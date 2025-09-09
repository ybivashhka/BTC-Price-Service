# BTC Price Service

Микросервис для получения текущей цены биткоина с биржи Binance с применением комиссии за обслуживание.

## Функциональность

- Получение цены BTC/USDT с биржи Binance через API
- Применение комиссии за обслуживание (по умолчанию 0.01%)
- Расчет средней цены из скорректированных bid/ask
- Автоматическое обновление цены каждые 10 секунд
- HTTP API для получения актуальных данных
- Веб-интерфейс для визуализации данных
## Визуал
<img width="1128" height="306" alt="image" src="https://github.com/user-attachments/assets/620dc705-a5ed-47e9-8cec-6f3b3b89f3a3" />

## API Endpoints

### GET /price
Возвращает текущую цену биткоина с учетом комиссии.

**Ответ:**
```json
{
  "symbol": "BTCUSDT",
  "source": "binance",
  "providerBaseUrl": "https://api.binance.com",
  "bid": 111578.5,
  "ask": 111578.51,
  "adjustedBid": 111567.34215,
  "adjustedAsk": 111589.667851,
  "average": 111578.5050005,
  "feePercent": 0.01,
  "updatedAt": "2025-09-09T00:31:05.900Z",
  "intervalMs": 10000
}
```

### GET /health
Проверка состояния сервиса.

**Ответ:**
```json
{
  "ok": true,
  "hasPrice": true
}
```

### GET /
Веб-интерфейс с автоматическим обновлением цены.

## Переменные окружения

| Переменная | По умолчанию | Описание |
|------------|--------------|----------|
| `PORT` | 3000 | HTTP порт сервиса |
| `SERVICE_FEE_PERCENT` | 0.01 | Комиссия в процентах |
| `UPDATE_INTERVAL_MS` | 10000 | Интервал обновления в миллисекундах |
| `UPDATE_INTERVAL_SECONDS` | - | Интервал обновления в секундах (альтернатива MS) |
| `SYMBOL` | BTCUSDT | Торговая пара |
| `BINANCE_BASE_URL` | https://api.binance.com | Базовый URL Binance API |
| `BINANCE_BASE_URLS` | - | Список URL через запятую (fallback) |
| `REQUEST_TIMEOUT_MS` | 5000 | Таймаут запросов к Binance |

## Запуск

### Локально

```bash
# Установка зависимостей
npm install

# Запуск с настройками по умолчанию
npm start

# Запуск с кастомными настройками
PORT=3000 SERVICE_FEE_PERCENT=0.01 UPDATE_INTERVAL_MS=10000 node src/server.js
```

### Docker

```bash
# Сборка образа
docker build -t btc-price-service .

# Запуск контейнера
docker run --rm -p 3000:3000 btc-price-service

# Запуск с кастомными настройками
docker run --rm -p 3000:3000 \
  -e SERVICE_FEE_PERCENT=0.02 \
  -e UPDATE_INTERVAL_MS=5000 \
  btc-price-service
```

## Примеры использования

### PowerShell
```powershell
# Запуск сервиса
$env:port=3000; $env:service_fee_percent=0.01; node src/server.js

# Проверка API
curl.exe http://localhost:3000/price
curl.exe http://localhost:3000/health
```

### cURL
```bash
# Получение цены
curl http://localhost:3000/price

# Проверка здоровья
curl http://localhost:3000/health
```

## Архитектура

- **Node.js** - серверная платформа
- **HTTP API** - RESTful интерфейс
- **Binance API** - источник данных о ценах
- **Docker** - контейнеризация
- **Fallback hosts** - отказоустойчивость при недоступности основного API

## Логирование

Сервис выводит в консоль:
- Старт обновлений с интервалом
- Успешные обновления цены
- Ошибки при получении данных от Binance

## Требования

- Node.js >= 18
- Доступ к интернету для запросов к Binance API
