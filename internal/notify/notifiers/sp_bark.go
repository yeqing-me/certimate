package notifiers

import (
	"fmt"

	"github.com/certimate-go/certimate/internal/domain"
	"github.com/certimate-go/certimate/pkg/core"
	barkimpl "github.com/certimate-go/certimate/pkg/core/notifier/providers/bark"
	xmaps "github.com/certimate-go/certimate/pkg/utils/maps"
)

func init() {
	Registries.MustRegister(domain.NotificationProviderTypeBark, func(options *ProviderFactoryOptions) (core.Notifier, error) {
		credentials := domain.AccessConfigForBark{}
		if err := xmaps.Populate(options.ProviderAccessConfig, &credentials); err != nil {
			return nil, fmt.Errorf("failed to populate provider access config: %w", err)
		}

		provider, err := barkimpl.NewNotifier(&barkimpl.NotifierConfig{
			ServerUrl:         credentials.ServerUrl,
			DeviceKey:         credentials.DeviceKey,
			Group:             credentials.Group,
			Title:             credentials.Title,
			Body:              credentials.Body,
			Sound:             credentials.Sound,
			Level:             credentials.Level,
			EncryptionEnabled: credentials.EncryptionEnabled,
			EncryptionKey:     credentials.EncryptionKey,
		})
		return provider, err
	})
}
