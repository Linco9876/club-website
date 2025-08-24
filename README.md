# Australian Flying Club Management System

A comprehensive web application for managing aircraft bookings, student training records, maintenance, and billing for Australian flying clubs.

## Features

### 🎯 Multi-User Role System
- **Admin**: Full system access and configuration
- **CFI/Senior Instructor**: Student management and oversight
- **Instructor**: Training records and lesson management
- **Student**: Personal training progress and bookings
- **Dispatcher**: Booking coordination and scheduling
- **Member/Pilot**: Aircraft booking and club access
- **Maintenance**: Aircraft status and defect management

### ✈️ Aircraft & Booking Management
- Real-time booking calendar with conflict detection
- Aircraft fleet management with status tracking
- Recurring booking patterns
- Instructor availability management
- Currency and endorsement validation before booking confirmation
- Mobile-optimized booking interface

### 📚 Student Training Records (LMS-lite)
- Comprehensive student profiles with Australian aviation IDs
- Progressive syllabus tracking with milestone management
- Detailed lesson records with weather, aircraft, and performance data
- Endorsement and rating management
- Document vault for certificates and evidence
- Student portal for progress tracking

### 🔧 Maintenance & Safety
- Aircraft defect reporting with photo attachments
- Automatic grounding system for safety-critical defects
- Maintenance scheduling based on hours and calendar dates
- Safety report system with risk management
- MEL (Minimum Equipment List) integration

### 💰 Billing & Payments
- Automated invoice generation from lesson completion
- Hobbs/Tach time integration for accurate billing
- Member pricing tiers and instructor rates
- Pre-paid account balances
- Integration ready for Xero accounting and Square payments

### 📊 Reporting & Analytics
- Flight hours by student, instructor, and aircraft
- Currency and expiry dashboards
- Aircraft utilisation reports
- Revenue analysis and trends
- Safety statistics and compliance monitoring

## Australian Compliance Features

- **Timezone**: Automatic AEST/AEDT switching for Australia/Melbourne
- **Date Format**: DD/MM/YYYY Australian standard
- **Currency**: Australian Dollar (AUD) with proper formatting
- **Aircraft Registration**: VH-XXX validation for Australian aircraft
- **Aviation Authorities**: RAAus and CASA ID tracking
- **Medical Certificates**: Class 1/2 tracking with expiry monitoring
- **Background Checks**: ASIC and WWCC expiry management

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Backend**: Supabase (PostgreSQL with real-time capabilities)
- **Authentication**: Supabase Auth with MFA support
- **Styling**: Tailwind CSS with custom aviation theme
- **Icons**: Heroicons for consistent UI
- **Date Handling**: date-fns with Australian locale
- **Notifications**: React Hot Toast
- **State Management**: React Context + Custom Hooks

## Security & Compliance

- **Row Level Security (RLS)**: Database-level access control
- **Audit Logging**: Complete audit trail for all operations
- **Role-Based Permissions**: Granular access control per module
- **Data Encryption**: At rest and in transit
- **Privacy Compliance**: Australian Privacy Principles adherent
- **MFA Support**: Multi-factor authentication options

## Getting Started

### Prerequisites
- Node.js 16+ and npm
- Supabase account
- Modern web browser

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <repository>
   cd flying-club-app
   npm install
   ```

2. **Set up Supabase**
   - Create a new Supabase project
   - Run the database migrations from `/supabase/migrations/`
   - Copy your Supabase URL and anon key

3. **Environment Configuration**
   ```bash
   cp .env.example .env.local
   ```
   Update with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Access the Application**
   - Open http://localhost:5173
   - Use demo credentials or create new account
   - Admin setup available after first login

### Demo Credentials
- **Admin**: admin@flyingclub.com.au / password123
- **Instructor**: instructor@flyingclub.com.au / password123  
- **Student**: student@flyingclub.com.au / password123

## Database Schema

The system uses a comprehensive PostgreSQL schema with:
- User profiles and role management
- Aircraft and booking entities
- Training records and lesson tracking
- Endorsement and certification management
- Maintenance and defect reporting
- Billing and invoice management
- Complete audit logging

## API Integration Ready

- **Xero Accounting**: Contact sync, invoice push, payment reconciliation
- **Square Payments**: Card processing, POS integration
- **Email/SMS**: Notification delivery (SMTP + Twilio)
- **Weather Services**: Bureau of Meteorology integration
- **Document Storage**: Supabase Storage for certificates and evidence

## Deployment Options

### Docker Deployment
```bash
docker build -t flying-club-app .
docker run -p 3000:3000 flying-club-app
```

### Vercel Deployment
```bash
npm run build
vercel --prod
```

### Fly.io Deployment
```bash
fly launch
fly deploy
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For support and questions:
- Email: support@flyingclub.com.au
- Documentation: [Wiki](link-to-wiki)
- Issues: [GitHub Issues](link-to-issues)

---

Built with ❤️ for the Australian aviation community