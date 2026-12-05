package bark

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/url"
	"strings"

	"github.com/go-resty/resty/v2"

	"github.com/certimate-go/certimate/internal/app"
	"github.com/certimate-go/certimate/pkg/core"
)

type (
	Provider     = core.Notifier
	NotifyResult = core.NotifierNotifyResult
)

const (
	notificationIconUrl = "https://raw.githubusercontent.com/yeqing-me/certimate/main/ui/public/logo.png"
	randomIVCharacters  = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
)

type NotifierConfig struct {
	// Bark 服务地址。
	ServerUrl string `json:"serverUrl"`
	// Bark 设备 Key。
	DeviceKey string `json:"deviceKey"`
	// 推送分组。
	Group string `json:"group"`
	// 自定义推送标题。
	Title string `json:"title"`
	// 自定义推送内容。
	Body string `json:"body"`
	// 推送铃声。
	Sound string `json:"sound"`
	// 推送级别。
	Level string `json:"level"`
	// 是否启用推送加密。
	EncryptionEnabled bool `json:"encryptionEnabled"`
	// 推送加密密钥。
	EncryptionKey string `json:"encryptionKey"`
}

type Notifier struct {
	config     *NotifierConfig
	logger     *slog.Logger
	httpClient *resty.Client
}

var _ Provider = (*Notifier)(nil)

func NewNotifier(config *NotifierConfig) (*Notifier, error) {
	if config == nil {
		return nil, fmt.Errorf("the configuration of the notifier provider is nil")
	}
	config.ServerUrl = strings.TrimSpace(config.ServerUrl)
	config.DeviceKey = strings.TrimSpace(config.DeviceKey)
	if config.DeviceKey == "" {
		return nil, fmt.Errorf("device key is required")
	}
	if strings.TrimSpace(config.ServerUrl) == "" {
		return nil, fmt.Errorf("server url is required")
	}
	if config.EncryptionEnabled {
		keyLength := len([]byte(config.EncryptionKey))
		if keyLength != 16 && keyLength != 24 && keyLength != 32 {
			return nil, fmt.Errorf("encryption key must be 16, 24 or 32 characters")
		}
	}

	client := resty.New().
		SetHeader("User-Agent", app.AppUserAgent)

	return &Notifier{
		config:     config,
		logger:     slog.Default(),
		httpClient: client,
	}, nil
}

func (n *Notifier) SetLogger(logger *slog.Logger) {
	if logger == nil {
		n.logger = slog.New(slog.DiscardHandler)
	} else {
		n.logger = logger
	}
}

func (n *Notifier) Notify(ctx context.Context, subject string, message string) (*NotifyResult, error) {
	title := n.config.Title
	if title == "" {
		title = subject
	}

	body := n.config.Body
	if body == "" {
		body = message
	}

	payload := map[string]any{
		"title": title,
		"body":  body,
		"icon":  notificationIconUrl,
	}
	if n.config.Group != "" {
		payload["group"] = n.config.Group
	}
	if n.config.Sound != "" {
		payload["sound"] = n.config.Sound
	}
	if n.config.Level != "" {
		payload["level"] = n.config.Level
	}

	endpoint := strings.TrimRight(n.config.ServerUrl, "/") + "/" + url.PathEscape(n.config.DeviceKey)

	req := n.httpClient.R().SetContext(ctx)
	if n.config.EncryptionEnabled {
		plainText, err := json.Marshal(payload)
		if err != nil {
			return nil, fmt.Errorf("bark api error: failed to marshal payload: %w", err)
		}

		ciphertext, iv, err := encryptCBC(string(plainText), n.config.EncryptionKey)
		if err != nil {
			return nil, fmt.Errorf("bark api error: failed to encrypt payload: %w", err)
		}

		req.SetFormData(map[string]string{
			"ciphertext": ciphertext,
			"iv":         iv,
		})
	} else {
		req.SetBody(payload)
	}

	type response struct {
		Code    int    `json:"code"`
		Message string `json:"message"`
	}
	result := &response{}
	resp, err := req.SetResult(result).Post(endpoint)
	if err != nil {
		return nil, fmt.Errorf("bark api error: failed to send request: %w", err)
	} else if resp.IsError() {
		return nil, fmt.Errorf("bark api error: unexpected status code: %d (resp: %s)", resp.StatusCode(), resp.String())
	} else if result.Code != 200 {
		return nil, fmt.Errorf("bark api error: code=%d, message=%s", result.Code, result.Message)
	}

	return &NotifyResult{}, nil
}

func encryptCBC(plainText string, key string) (string, string, error) {
	block, err := aes.NewCipher([]byte(key))
	if err != nil {
		return "", "", err
	}

	iv, err := randomIV(block.BlockSize())
	if err != nil {
		return "", "", err
	}

	padded := pkcs7Pad([]byte(plainText), block.BlockSize())
	ciphertext := make([]byte, len(padded))
	cipher.NewCBCEncrypter(block, []byte(iv)).CryptBlocks(ciphertext, padded)

	return base64.StdEncoding.EncodeToString(ciphertext), iv, nil
}

func randomIV(length int) (string, error) {
	bytes := make([]byte, length)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}

	iv := make([]byte, length)
	for i, b := range bytes {
		iv[i] = randomIVCharacters[int(b)%len(randomIVCharacters)]
	}
	return string(iv), nil
}

func pkcs7Pad(data []byte, blockSize int) []byte {
	padding := blockSize - len(data)%blockSize
	padded := make([]byte, len(data)+padding)
	copy(padded, data)
	for i := len(data); i < len(padded); i++ {
		padded[i] = byte(padding)
	}
	return padded
}
