# Database Schema

Du an nay dang su dung MongoDB voi `mongoose`, vi vay "bang" duoc hieu la `collection`.

## 1. users

| Thuoc tinh | Kieu du lieu | Bat buoc | Mac dinh | Rang buoc / Ghi chu |
|---|---|---|---|---|
| `_id` | ObjectId | Co | MongoDB tu sinh | Khoa chinh |
| `name` | String | Co | - | `trim: true` |
| `email` | String | Co | - | `unique`, lowercase, validate email |
| `phone` | String | Co | - | `unique` |
| `password` | String | Co | - | `minlength: 6`, `select: false`, duoc hash truoc khi luu |
| `role` | String | Khong | `user` | `enum: user, staff, admin` |
| `isVerified` | Boolean | Khong | `false` | - |
| `otp` | String | Khong | - | `select: false` |
| `otpExpires` | Date | Khong | - | `select: false` |
| `resetPasswordOTP` | String | Khong | - | `select: false` |
| `resetPasswordOTPExpires` | Date | Khong | - | `select: false` |
| `profileImage` | String | Khong | `null` | - |
| `totalBookings` | Number | Khong | `0` | - |
| `totalMoneySpent` | Number | Khong | `0` | - |
| `createdAt` | Date | Khong | `Date.now` | Co khai bao thu cong va cung co `timestamps` |
| `updatedAt` | Date | Co | `timestamps` | Tu dong boi Mongoose |

## 2. parkinglots

| Thuoc tinh | Kieu du lieu | Bat buoc | Mac dinh | Rang buoc / Ghi chu |
|---|---|---|---|---|
| `_id` | ObjectId | Co | MongoDB tu sinh | Khoa chinh |
| `name` | String | Co | - | `trim: true` |
| `address` | String | Co | - | - |
| `city` | String | Co | - | - |
| `location.type` | String | Khong | `Point` | `enum: Point` |
| `location.coordinates` | Number[] | Co | - | Mang `[longitude, latitude]` |
| `totalSlots` | Number | Co | - | `min: 1` |
| `slotsByType.twoWheeler` | Number | Khong | `0` | - |
| `slotsByType.threeWheeler` | Number | Khong | `0` | - |
| `slotsByType.fourWheeler` | Number | Khong | `0` | - |
| `slotsByType.heavyVehicle` | Number | Khong | `0` | - |
| `hourlyRate` | Number | Co | `50` | - |
| `maxHours` | Number | Khong | `24` | - |
| `overStayFinePerHour` | Number | Khong | `100` | - |
| `createdBy` | ObjectId | Co | - | Ref `users._id` |
| `isActive` | Boolean | Khong | `true` | - |
| `createdAt` | Date | Khong | `Date.now` | Co khai bao thu cong va cung co `timestamps` |
| `updatedAt` | Date | Co | `timestamps` | Tu dong boi Mongoose |

Index:
- `location: 2dsphere`

## 3. slots

| Thuoc tinh | Kieu du lieu | Bat buoc | Mac dinh | Rang buoc / Ghi chu |
|---|---|---|---|---|
| `_id` | ObjectId | Co | MongoDB tu sinh | Khoa chinh |
| `slotNumber` | String | Co | - | - |
| `parkingId` | ObjectId | Co | - | Ref `parkinglots._id` |
| `slotType` | String | Co | - | `enum: twoWheeler, threeWheeler, fourWheeler, heavyVehicle` |
| `status` | String | Khong | `available` | `enum: available, occupied, reserved, maintenance` |
| `currentBookingId` | ObjectId | Khong | `null` | Ref `bookings._id` |
| `lastOccupiedBy` | ObjectId | Khong | `null` | Ref `users._id` |
| `lastOccupiedTime` | Date | Khong | `null` | - |
| `isActive` | Boolean | Khong | `true` | - |
| `createdAt` | Date | Khong | `Date.now` | Co khai bao thu cong va cung co `timestamps` |
| `updatedAt` | Date | Co | `timestamps` | Tu dong boi Mongoose |

Index:
- Unique compound index: `parkingId + slotNumber`

## 4. bookings

| Thuoc tinh | Kieu du lieu | Bat buoc | Mac dinh | Rang buoc / Ghi chu |
|---|---|---|---|---|
| `_id` | ObjectId | Co | MongoDB tu sinh | Khoa chinh |
| `bookingId` | String | Khong | `BK-<timestamp>` | `unique` |
| `userId` | ObjectId | Co | - | Ref `users._id` |
| `parkingId` | ObjectId | Co | - | Ref `parkinglots._id` |
| `slotId` | ObjectId | Co | - | Ref `slots._id` |
| `vehicleType` | String | Co | - | `enum: twoWheeler, threeWheeler, fourWheeler, heavyVehicle` |
| `vehicleNumber` | String | Co | - | - |
| `startTime` | Date | Co | - | - |
| `endTime` | Date | Co | - | - |
| `bookingAmount` | Number | Co | `0` | - |
| `fineAmount` | Number | Khong | `0` | - |
| `totalPaid` | Number | Khong | `0` | - |
| `paymentStatus` | String | Khong | `pending` | `enum: pending, completed, failed` |
| `bookingStatus` | String | Khong | `pending` | `enum: pending, confirmed, parked, completed, cancelled, overdue` |
| `finePaid` | Boolean | Khong | `false` | - |
| `qrCode` | String | Khong | `null` | - |
| `transactionId` | String | Khong | `null` | - |
| `paymentMethod` | String | Khong | `qr` | - |
| `razorpayOrderId` | String | Khong | `null` | - |
| `razorpayPaymentId` | String | Khong | `null` | - |
| `isParked` | Boolean | Khong | `false` | - |
| `parkedAt` | Date | Khong | `null` | - |
| `unparkedAt` | Date | Khong | `null` | - |
| `staffVerificationId` | ObjectId | Khong | `null` | Ref `users._id` |
| `notes` | String | Khong | `''` | - |
| `createdAt` | Date | Khong | `Date.now` | Co khai bao thu cong va cung co `timestamps` |
| `updatedAt` | Date | Co | `timestamps` | Tu dong boi Mongoose |

Index:
- `userId + createdAt(desc)`
- `parkingId + startTime`
- `bookingStatus`

## 5. payments

| Thuoc tinh | Kieu du lieu | Bat buoc | Mac dinh | Rang buoc / Ghi chu |
|---|---|---|---|---|
| `_id` | ObjectId | Co | MongoDB tu sinh | Khoa chinh |
| `transactionId` | String | Co | `TXN-<timestamp>` | `unique` |
| `bookingId` | ObjectId | Co | - | Ref `bookings._id` |
| `userId` | ObjectId | Co | - | Ref `users._id` |
| `amount` | Number | Co | - | `min: 0` |
| `paymentType` | String | Khong | `booking` | `enum: booking, fine, extension` |
| `paymentMethod` | String | Khong | `qr` | `enum: qr, card, upi, wallet` |
| `status` | String | Khong | `pending` | `enum: pending, completed, failed, refunded` |
| `razorpayOrderId` | String | Khong | `null` | - |
| `razorpayPaymentId` | String | Khong | `null` | - |
| `qrCodeData` | String | Khong | `null` | - |
| `description` | String | Khong | `''` | - |
| `createdAt` | Date | Khong | `Date.now` | Co khai bao thu cong va cung co `timestamps` |
| `updatedAt` | Date | Co | `timestamps` | Tu dong boi Mongoose |

Index:
- `userId + createdAt(desc)`
- `bookingId`
- `status`

## 6. feedbacks

| Thuoc tinh | Kieu du lieu | Bat buoc | Mac dinh | Rang buoc / Ghi chu |
|---|---|---|---|---|
| `_id` | ObjectId | Co | MongoDB tu sinh | Khoa chinh |
| `userId` | ObjectId | Co | - | Ref `users._id` |
| `name` | String | Co | - | - |
| `email` | String | Co | - | - |
| `subject` | String | Co | - | `trim: true` |
| `message` | String | Co | - | - |
| `rating` | Number | Khong | `5` | `min: 1`, `max: 5` |
| `status` | String | Khong | `pending` | `enum: pending, reviewed, resolved` |
| `createdAt` | Date | Co | `timestamps` | Tu dong boi Mongoose |
| `updatedAt` | Date | Co | `timestamps` | Tu dong boi Mongoose |

## Quan he giua cac collection

- `parkinglots.createdBy` -> `users._id`
- `slots.parkingId` -> `parkinglots._id`
- `slots.currentBookingId` -> `bookings._id`
- `slots.lastOccupiedBy` -> `users._id`
- `bookings.userId` -> `users._id`
- `bookings.parkingId` -> `parkinglots._id`
- `bookings.slotId` -> `slots._id`
- `bookings.staffVerificationId` -> `users._id`
- `payments.bookingId` -> `bookings._id`
- `payments.userId` -> `users._id`
- `feedbacks.userId` -> `users._id`

## Nguon sinh schema

Schema nay duoc tong hop tu cac file model sau:
- `src/models/User.js`
- `src/models/ParkingLot.js`
- `src/models/Slot.js`
- `src/models/Booking.js`
- `src/models/Payment.js`
- `src/models/Feedback.js`
