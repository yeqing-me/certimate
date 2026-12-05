package bark

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestEncryptCBC(t *testing.T) {
	key := "1234567890123456"
	plainText := `{"title":"Certificate Renewal","body":"The certificate is about to expire."}`

	ciphertext, iv, err := encryptCBC(plainText, key)
	if err != nil {
		t.Fatalf("encryptCBC() error = %v", err)
	}
	if len(iv) != aes.BlockSize {
		t.Fatalf("encryptCBC() iv length = %d, want %d", len(iv), aes.BlockSize)
	}

	block, err := aes.NewCipher([]byte(key))
	if err != nil {
		t.Fatalf("aes.NewCipher() error = %v", err)
	}

	data, err := base64.StdEncoding.DecodeString(ciphertext)
	if err != nil {
		t.Fatalf("base64 decode error = %v", err)
	}

	decrypted := make([]byte, len(data))
	cipher.NewCBCDecrypter(block, []byte(iv)).CryptBlocks(decrypted, data)

	decrypted, err = pkcs7Unpad(decrypted, block.BlockSize())
	if err != nil {
		t.Fatalf("pkcs7Unpad() error = %v", err)
	}
	if string(decrypted) != plainText {
		t.Fatalf("decrypted plaintext = %q, want %q", decrypted, plainText)
	}
}

func TestNewNotifierValidation(t *testing.T) {
	tests := []struct {
		name              string
		serverUrl         string
		deviceKey         string
		encryptionEnabled bool
		encryptionKey     string
		wantErr           bool
	}{
		{
			name:      "missing server url",
			deviceKey: "device",
			wantErr:   true,
		},
		{
			name:      "missing device key",
			serverUrl: "https://api.day.app",
			wantErr:   true,
		},
		{
			name:              "invalid encryption key length",
			serverUrl:         "https://api.day.app",
			deviceKey:         "device",
			encryptionEnabled: true,
			encryptionKey:     "123456789012345",
			wantErr:           true,
		},
		{
			name:              "valid 16 character key",
			serverUrl:         "https://api.day.app",
			deviceKey:         "device",
			encryptionEnabled: true,
			encryptionKey:     "1234567890123456",
		},
		{
			name:              "valid 24 character key",
			serverUrl:         "https://api.day.app",
			deviceKey:         "device",
			encryptionEnabled: true,
			encryptionKey:     "123456789012345678901234",
		},
		{
			name:              "valid 32 character key",
			serverUrl:         "https://api.day.app",
			deviceKey:         "device",
			encryptionEnabled: true,
			encryptionKey:     strings.Repeat("a", 32),
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := NewNotifier(&NotifierConfig{
				ServerUrl:         tt.serverUrl,
				DeviceKey:         tt.deviceKey,
				EncryptionEnabled: tt.encryptionEnabled,
				EncryptionKey:     tt.encryptionKey,
			})
			if (err != nil) != tt.wantErr {
				t.Fatalf("NewNotifier() error = %v, wantErr = %v", err, tt.wantErr)
			}
		})
	}
}

func TestNotify(t *testing.T) {
	key := "1234567890123456"

	tests := []struct {
		name              string
		encryptionEnabled bool
	}{
		{name: "plain"},
		{name: "encrypted", encryptionEnabled: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			var gotPath string
			var gotPayload map[string]any

			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				gotPath = r.URL.Path

				if strings.HasPrefix(r.Header.Get("Content-Type"), "application/json") {
					if err := json.NewDecoder(r.Body).Decode(&gotPayload); err != nil {
						t.Errorf("failed to decode request body: %v", err)
						return
					}
				} else {
					if err := r.ParseForm(); err != nil {
						t.Errorf("failed to parse form: %v", err)
						return
					}

					ciphertext := r.Form.Get("ciphertext")
					iv := r.Form.Get("iv")
					if ciphertext == "" || iv == "" {
						t.Errorf("encrypted request is missing ciphertext or iv")
						return
					}

					decrypted, err := decryptCBC(ciphertext, key, iv)
					if err != nil {
						t.Errorf("failed to decrypt request body: %v", err)
						return
					}
					if err := json.Unmarshal([]byte(decrypted), &gotPayload); err != nil {
						t.Errorf("failed to decode decrypted request body: %v", err)
						return
					}
				}

				w.Header().Set("Content-Type", "application/json")
				_, _ = w.Write([]byte(`{"code":200,"message":"success"}`))
			}))
			defer server.Close()

			notifier, err := NewNotifier(&NotifierConfig{
				ServerUrl:         server.URL,
				DeviceKey:         "device",
				Group:             "group",
				Title:             "Custom title",
				Body:              "Custom body",
				Sound:             "minuet",
				Level:             "timeSensitive",
				EncryptionEnabled: tt.encryptionEnabled,
				EncryptionKey:     key,
			})
			if err != nil {
				t.Fatalf("NewNotifier() error = %v", err)
			}

			if _, err := notifier.Notify(context.Background(), "Subject", "Message"); err != nil {
				t.Fatalf("Notify() error = %v", err)
			}

			if gotPath != "/device" {
				t.Fatalf("request path = %q, want %q", gotPath, "/device")
			}
			if gotPayload["title"] != "Custom title" {
				t.Fatalf("request title = %v, want %q", gotPayload["title"], "Custom title")
			}
			if gotPayload["body"] != "Custom body" {
				t.Fatalf("request body = %v, want %q", gotPayload["body"], "Custom body")
			}
			if gotPayload["group"] != "group" {
				t.Fatalf("request group = %v, want %q", gotPayload["group"], "group")
			}
			if gotPayload["sound"] != "minuet" {
				t.Fatalf("request sound = %v, want %q", gotPayload["sound"], "minuet")
			}
			if gotPayload["level"] != "timeSensitive" {
				t.Fatalf("request level = %v, want %q", gotPayload["level"], "timeSensitive")
			}
			if icon, _ := gotPayload["icon"].(string); !strings.HasSuffix(icon, "/ui/public/logo.png") {
				t.Fatalf("request icon = %v, want the Certimate logo", gotPayload["icon"])
			}
		})
	}
}

func decryptCBC(ciphertext string, key string, iv string) (string, error) {
	block, err := aes.NewCipher([]byte(key))
	if err != nil {
		return "", err
	}

	data, err := base64.StdEncoding.DecodeString(ciphertext)
	if err != nil {
		return "", err
	}

	decrypted := make([]byte, len(data))
	cipher.NewCBCDecrypter(block, []byte(iv)).CryptBlocks(decrypted, data)

	decrypted, err = pkcs7Unpad(decrypted, block.BlockSize())
	if err != nil {
		return "", err
	}
	return string(decrypted), nil
}

func pkcs7Unpad(data []byte, blockSize int) ([]byte, error) {
	if len(data) == 0 || len(data)%blockSize != 0 {
		return nil, aes.KeySizeError(len(data))
	}

	padding := int(data[len(data)-1])
	if padding == 0 || padding > blockSize || len(data) < padding {
		return nil, aes.KeySizeError(padding)
	}
	for _, b := range data[len(data)-padding:] {
		if int(b) != padding {
			return nil, aes.KeySizeError(padding)
		}
	}
	return data[:len(data)-padding], nil
}
