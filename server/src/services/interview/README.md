# Call Duration Service

This service tracks the duration of video interview calls using TAVUS webhook events.

## Overview

The call duration service automatically calculates and stores the duration of video interviews by processing TAVUS webhook events:

- `system.replica_joined`: Marks the start of the call
- `system.shutdown`: Marks the end of the call and calculates duration

## Features

- **Automatic Duration Calculation**: Calculates call duration in seconds and minutes
- **Timestamp Tracking**: Stores start and end times for each call
- **Error Handling**: Gracefully handles missing timestamps or session data
- **API Endpoint**: Provides REST API to retrieve call duration data

## API Endpoints

### Get Call Duration

```
GET /api/v1/interviews/{interviewId}/call-duration
```

**Response:**

```json
{
  "message": "Call duration data retrieved successfully.",
  "data": {
    "startTime": "2024-01-01T10:00:00.000Z",
    "endTime": "2024-01-01T10:05:30.000Z",
    "durationSeconds": 330,
    "durationMinutes": 5,
    "isCompleted": true
  }
}
```

## Database Schema Updates

The `VideoInterviewConversation` interface has been extended with new fields:

```typescript
export interface VideoInterviewConversation {
  // ... existing fields
  startTime?: Date;
  endTime?: Date;
  durationMinutes?: number;
  isCompleted?: boolean;
}
```

## Webhook Integration

The service integrates with the existing TAVUS webhook handler:

1. **Replica Joined Event**: Calls `handleCallStart()` to record the start time
2. **System Shutdown Event**: Calls `handleCallEnd()` to calculate and store duration

## Usage Example

```typescript
import {
  getCallDuration,
  handleCallStart,
  handleCallEnd,
} from "./callDurationService";

// Get duration for an interview
const duration = await getCallDuration("interview-id");

// Handle webhook events (automatically done by webhook handler)
await handleCallStart("interview-id", "2024-01-01T10:00:00Z");
const result = await handleCallEnd("interview-id", "2024-01-01T10:05:30Z");
```

## Error Handling

- Missing timestamps are logged as warnings
- Missing session data returns null
- Database errors are properly thrown and logged
- Graceful fallback when start time is missing (still marks call as completed)
