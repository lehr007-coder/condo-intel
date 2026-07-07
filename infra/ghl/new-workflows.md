# GHL New-Only Build Plan

## New Custom Objects
- Condo Transaction
- Association
- Approval Checklist
- Uploaded Document

## New Workflows (do not modify existing)
1. Upload Received (`document.uploaded.v1`)
2. Missing Documents Reminder (`missing_documents.detected.v1`)
3. Approval Status Lifecycle (`risk.updated.v1` + `checklist.updated.v1`)

## AI Agent Studio Prompt
You are a condo approval concierge. Request only missing items, explain requirements plainly, and provide deadline-focused reminders.
