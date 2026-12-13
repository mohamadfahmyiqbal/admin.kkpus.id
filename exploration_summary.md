# Registration-Related Files Exploration Summary

## Project Structure
Explored three directories: `kkpusid` (frontend), `api.kkpus.id` (backend), and `admin.kkpus.id` (admin interface).

## kkpusid (Frontend)

### Registration Form (8 steps)
- `src/pages/anggota/RegistrationFormDetail/pages/RegistrationFormDetail.jsx` - Main form
- `src/pages/anggota/RegistrationFormDetail/components/registrationFormHelpers.js` - Validation logic
- `src/pages/anggota/RegistrationFormDetail/components/registrationFormHelpers.test.js` - Tests

### Step Components
- `Step1PersonalData.jsx` - NIK, name, address with cascading selects (province/city/district/village)
- `Step2Account.jsx` - Account type, phone, email
- `Step3CaptureKTP.jsx` - KTP photo via webcam
- `Step4Swafoto.jsx` - Selfie photo
- `Step5Employment.jsx` - Occupation, employer
- `Step6EmergencyContact.jsx` - Emergency contact
- `Step7BankData.jsx` - Bank account details
- `Step8Summary.jsx` - Summary with image preview

### Post-Registration
- `RegistrationPage.jsx` - Status page after submission
- `RegistrationSummary.jsx` - Status summary with real-time socket updates
- `useRegistrationStatus.js` - Status hook
- `useRegistrationSocket.js` - WebSocket for status updates

### UI Components
- `RegistrationProgressBar.jsx` - Step progress
- `RegistrationStepContent.jsx` - Step container
- `RegistrationFormFooter.jsx` - Navigation/footer
- `RegistrationCard.jsx` - Dashboard card

## api.kkpus.id (Backend)

### Controllers
- `submitRegistration.js` - Handles registration submission, photo storage, approval flow
- `getRegistrationStatus.js` - Gets registration status
- `registrationPaymentEvidence.js` - Payment verification
- `registerAccount.js` - Account creation

### Models
- `member_registrations.js` - Sequelize model with all registration fields

### API Endpoints
- `POST /anggota/pendaftaran` - Submit registration
- `GET /registration-status` - Check status

## admin.kkpus.id (Admin)
- `RegistrationReviewModal.jsx` - Admin review/approval modal
- Audit documentation

## Rollback/2026-11-02 Branch Changes
- Refactored validation with FIELD_STEP_MAP
- Added validateRegistration() for full multi-step validation
- Improved error handling (no keys for valid fields)
- RegistrationStepContent component updates
- PhotoDisplay improvements
- New test file
