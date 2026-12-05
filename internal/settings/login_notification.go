package settings

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"github.com/pocketbase/pocketbase/core"

	"github.com/certimate-go/certimate/internal/app"
	"github.com/certimate-go/certimate/internal/domain"
	"github.com/certimate-go/certimate/internal/notify"
	"github.com/certimate-go/certimate/internal/repository"
)

func registerLoginNotificationHook() {
	app.GetApp().OnRecordAuthWithPasswordRequest().BindFunc(func(e *core.RecordAuthWithPasswordRequestEvent) error {
		if err := e.Next(); err != nil {
			return err
		}

		if e.Record == nil || e.Record.Collection().Name != core.CollectionNameSuperusers {
			return nil
		}

		// Ignore password re-authentication performed from an already logged-in session
		// (for example, verifying the old password before changing it).
		if e.Request.Header.Get("Authorization") != "" {
			return nil
		}

		go sendLoginNotification(e.Record)
		return nil
	})
}

func sendLoginNotification(record *core.Record) {
	settingsRepo := repository.NewSettingsRepository()
	settings, err := settingsRepo.GetByName(context.Background(), domain.SettingsNameLoginNotification)
	if err != nil {
		if !domain.IsRecordNotFoundError(err) {
			slog.Warn("[CERTIMATE] failed to load login notification settings", slog.Any("error", err))
		}
		return
	}

	content := settings.Content.AsLoginNotification()
	if !content.Enabled || len(content.AccessIds) == 0 {
		return
	}

	accessRepo := repository.NewAccessRepository()
	client := notify.NewClient()
	subject := "[Certimate] 登录通知"
	message := fmt.Sprintf("账号 %s 于 %s 登录 Certimate。", record.GetString("email"), time.Now().Format("2006-01-02 15:04:05"))

	for _, accessId := range content.AccessIds {
		ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)

		access, err := accessRepo.GetById(ctx, accessId)
		if err != nil {
			slog.Warn("[CERTIMATE] failed to load login notification access", slog.Any("error", err), slog.String("accessId", accessId))
			cancel()
			continue
		}
		if access.Reserve != "notif" {
			cancel()
			continue
		}

		_, err = client.SendNotification(ctx, &notify.SendNotificationRequest{
			Provider:               domain.NotificationProviderType(access.Provider),
			ProviderAccessConfig:   access.Config,
			ProviderExtendedConfig: make(map[string]any),
			Subject:                subject,
			Message:                message,
		})
		if err != nil {
			slog.Warn("[CERTIMATE] failed to send login notification", slog.Any("error", err), slog.String("accessId", accessId))
		}

		cancel()
	}
}
