# BTC Price Service

Микросервис для получения текущей цены биткоина с биржи Binance с применением комиссии за обслуживание.

## Возможности

- Получение цены BTC/USDT с Binance API
- Применение комиссии за обслуживание (по умолчанию 0.01%)
- Автоматическое обновление цены каждые 10 секунд
- Веб-интерфейс для просмотра цен
- REST API для программного доступа
- Настройка через переменные окружения
- Docker-контейнер для развертывания

## Быстрый старт

### Локальный запуск

1. Установите Node.js 18+
2. Клонируйте репозиторий
3. Запустите сервис:

```bash
node src/server.js
```

Сервис будет доступен по адресу: http://localhost:3000

### Docker

```bash
# Сборка образа
docker build -t btc-price-service .

# Запуск контейнера
docker run --rm -p 3000:3000 btc-price-service
```

## API Endpoints

- `GET /` - Веб-интерфейс
- `GET /price` - JSON с ценами
- `GET /health` - Статус сервиса

## Переменные окружения

| Переменная | По умолчанию | Описание |
|------------|--------------|----------|
| `PORT` | 3000 | HTTP порт |
| `UPDATE_INTERVAL_MS` | 10000 | Интервал обновления (мс) |
| `SERVICE_FEE_PERCENT` | 0.01 | Комиссия за обслуживание (%) |
| `SYMBOL` | BTCUSDT | Торговая пара |
| `BINANCE_BASE_URLS` | api.binance.com,api1.binance.com,api2.binance.com,api3.binance.com | Список хостов Binance |
| `REQUEST_TIMEOUT_MS` | 5000 | Таймаут запросов (мс) |

## Пример ответа API

```json
{
  "symbol": "BTCUSDT",
  "source": "binance",
  "providerBaseUrl": "https://api.binance.com",
  "bid": 112043.86,
  "ask": 112043.87,
  "adjustedBid": 112032.655614,
  "adjustedAsk": 112055.074387,
  "average": 112043.8650005,
  "feePercent": 0.01,
  "updatedAt": "2025-09-08T23:54:48.788Z",
  "intervalMs": 10000
}
```

## Архитектура

- **src/server.js** - HTTP сервер
- **src/pricingService.js** - Логика обновления цен
- **src/binanceClient.js** - Клиент для Binance API
- **src/config.js** - Конфигурация
- **public/** - Статические файлы веб-интерфейса
