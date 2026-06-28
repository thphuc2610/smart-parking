# Smart Parking System - API Contracts

This document defines the backend/frontend contract for the current implementation phase.

## Response Shape

All APIs should prefer this shape:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {}
}
```

List APIs may include:

```json
{
  "success": true,
  "count": 10,
  "total": 50,
  "pages": 5,
  "data": []
}
```

Error APIs:

```json
{
  "success": false,
  "message": "Reason",
  "error": "Optional technical detail"
}
```

## Staff Web Contracts

### Get Pending Entries

```text
GET /api/staff/pending-entries?parkingId=&page=1&limit=10
```

Used by Staff Web to display confirmed bookings waiting for entry.

### Get Booking Details

```text
GET /api/staff/booking/:bookingId
```

`bookingId` can be MongoDB `_id` or human booking code.

### Verify Parking Entry

```text
POST /api/staff/verify-parking
```

Request:

```json
{
  "bookingId": "booking id or booking code",
  "slotId": "slot object id"
}
```

Response data:

```json
{
  "bookingId": "id",
  "vehicleNumber": "plate",
  "slotNumber": "A-01",
  "parkedAt": "date",
  "booking": {},
  "session": {}
}
```

### Get Parked Vehicles

```text
GET /api/staff/parked-vehicles?parkingId=&page=1&limit=10
```

Returns active `ParkingSession` records transformed into the existing Staff Web shape.

### Mark Unparked

```text
POST /api/staff/mark-unparked/:bookingId
```

The `:bookingId` param currently accepts:

- Booking `_id`.
- Active ParkingSession `_id`.

Response includes:

```json
{
  "session": {},
  "overstayFine": 0
}
```

## Hikvision Contracts

### Get Hikvision Monitor Summary

```text
GET /api/hikvision/monitor?parkingId=&limit=12
```

Used by Staff Web to show latest ANPR events, device health, and barrier state.

### List Hikvision Events

```text
GET /api/hikvision/events?parkingId=&limit=12
```

Returns recent persisted Hikvision events for staff review.

### Ingest Hikvision Event

```text
POST /api/hikvision/events
```

Request shape is flexible. The backend normalizes ANPR payloads into:

```json
{
  "parkingId": "parking lot id",
  "deviceId": "camera/device id",
  "eventType": "ANPR",
  "plateNumber": "51A12345",
  "laneNo": 1,
  "confidenceLevel": 95,
  "snapshotUrl": "",
  "plateCropUrl": ""
}
```

### Open Barrier

```text
POST /api/hikvision/devices/:deviceId/open-barrier
```

Used by Staff Web to trigger a barrier device after manual approval or automatic match.

## Session Contracts

### Get Active Sessions

```text
GET /api/sessions/active?parkingId=&page=1&limit=20
```

### Get Session By ID

```text
GET /api/sessions/:sessionId
```

## Device Contracts

### Get Devices

```text
GET /api/devices?parkingId=&type=&status=
```

### Create Device

```text
POST /api/devices
```

Admin only.

Request:

```json
{
  "name": "Gate 1 Barrier",
  "code": "BARRIER_GATE_1",
  "type": "barrier",
  "parkingId": "parking lot id",
  "locationLabel": "Entrance gate",
  "status": "online",
  "ipAddress": "192.168.1.10",
  "metadata": {}
}
```

Supported device types:

```text
camera
led
barrier
sensor
```

### Update Device

```text
PUT /api/devices/:deviceId
```

## Backend API Groups

| API group | Purpose |
|---|---|
| `/api/auth` | Login/register/profile |
| `/api/parking` | Parking lots and slots |
| `/api/bookings` | User booking flow |
| `/api/staff` | Staff entry/exit operation |
| `/api/sessions` | Active parking sessions |
| `/api/devices` | Camera/LED/barrier/sensor management |
| `/api/hikvision` | Hikvision ANPR ingest, monitor, barrier control |
| `/api/admin` | Dashboard and reports |
| `/api/payments` | Payment/fine flow |
| `/api/feedbacks` | Support/feedback |

Admin only.

### Send Device Command

```text
POST /api/devices/:deviceId/command
```

Request:

```json
{
  "command": "open",
  "payload": {}
}
```

Supported commands:

| Device type | Commands |
|---|---|
| camera | `capture`, `read_plate`, `health_check` |
| led | `display_message`, `clear_message`, `health_check` |
| barrier | `open`, `close`, `health_check` |
| sensor | `read_status`, `calibrate`, `health_check` |

## Admin Web Contracts

Existing dashboard endpoints:

```text
GET /api/admin/dashboard-summary
GET /api/admin/vehicle-stats
GET /api/admin/revenue-stats
GET /api/admin/booking-trends
GET /api/admin/fine-stats
GET /api/admin/parking-performance
GET /api/admin/hourly-trends
```

Management screens should use:

```text
GET /api/parking/all
POST /api/parking/create
PUT /api/parking/:parkingId/update
GET /api/devices
POST /api/devices
PUT /api/devices/:deviceId
GET /api/hikvision/monitor
GET /api/hikvision/events
POST /api/hikvision/events
POST /api/hikvision/devices/:deviceId/open-barrier
```
