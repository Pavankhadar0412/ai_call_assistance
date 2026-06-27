# AI Survey Call Assistant

A full-stack web application that automates survey collection and AI-powered voice calls for educational purposes. Users submit a survey form, and the system automatically triggers an AI voice call using Twilio Voice API to gather their interest in a project.

## Features

- **Survey Form**: Collect user information including name, email, phone, college/company, and interest area
- **AI Voice Calls**: Automatically trigger Twilio voice calls after form submission
- **Interactive Call Flow**: Users can press 1 (interested), 2 (not interested), or 3 (need more time)
- **Call Forwarding**: Automatically forward interested users to the project owner
- **Admin Dashboard**: View all surveys, call status, and analytics
- **Call Logs**: Detailed logs of all calls with status and duration
- **CSV Export**: Download survey responses as CSV
- **Retry Failed Calls**: Retry failed calls individually or in bulk
- **Analytics**: Visual charts showing response distribution and call status
- **Mobile Responsive**: Fully responsive design for all devices

## Tech Stack

### Frontend
- React.js 18
- Tailwind CSS
- Recharts (for analytics charts)
- Lucide React (icons)
- Axios (API client)
- React Router DOM

### Backend
- Node.js
- Express.js
- MongoDB (with Mongoose)
- Twilio Voice API
- OpenAI API (optional, for advanced features)

### Security
- Helmet (HTTP headers)
- CORS
- Rate limiting
- Input validation (Joi)
- Environment variables

## Project Structure

```
ai_call/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   │   ├── SurveyForm.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── services/       # API services
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── index.html
├── server/                 # Express backend
│   ├── models/             # MongoDB models
│   │   ├── Survey.js
│   │   └── CallLog.js
│   ├── routes/             # API routes
│   │   ├── surveyRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── callRoutes.js
│   │   └── twilioWebhookRoutes.js
│   ├── controllers/        # Route controllers
│   │   ├── surveyController.js
│   │   ├── dashboardController.js
│   │   ├── callController.js
│   │   └── twilioWebhookController.js
│   ├── services/           # External services
│   │   ├── twilioService.js
│   │   └── openaiService.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── models/                 # Shared models (symlink to server/models)
├── routes/                 # Shared routes (symlink to server/routes)
├── controllers/            # Shared controllers (symlink to server/controllers)
├── services/               # Shared services (symlink to server/services)
├── twilio/                 # Twilio configuration
└── dashboard/              # Dashboard components (symlink to client/src/pages)
```

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Twilio Account (with Voice API enabled)
- OpenAI Account (optional, for advanced features)
- Git

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd ai_call
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your credentials:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/ai-survey-call
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/ai-survey-call

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Owner Phone Number (for forwarding interested calls)
OWNER_PHONE_NUMBER=+1234567890

# Server URL (for Twilio webhooks - use ngrok for local development)
SERVER_URL=http://localhost:5000

# Client URL (for CORS)
CLIENT_URL=http://localhost:3000

# OpenAI Configuration (optional)
OPENAI_API_KEY=your_openai_api_key
```

### 3. Frontend Setup

```bash
cd ../client
npm install
```

Create a `.env` file in the `client` directory:

```bash
cp .env.example .env
```

Edit the `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. MongoDB Setup

#### Option A: Local MongoDB

Install MongoDB locally and start the service:

```bash
# On Windows
net start MongoDB

# On macOS/Linux
sudo systemctl start mongod
```

#### Option B: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get your connection string and update `MONGODB_URI` in `.env`

### 5. Twilio Setup

1. Create a free account at [Twilio](https://www.twilio.com)
2. Get your Account SID and Auth Token from the console
3. Purchase a phone number (or use the trial number)
4. Update your `.env` file with Twilio credentials

### 6. Local Development with ngrok (for Twilio Webhooks)

Since Twilio needs a public URL to send webhooks, use ngrok:

```bash
# Install ngrok
# Download from https://ngrok.com/download

# Start ngrok
ngrok http 5000
```

Copy the ngrok URL and update `SERVER_URL` in your `.env` file:

```env
SERVER_URL=https://your-ngrok-url.ngrok.io
```

## Running the Application

### Start the Backend

```bash
cd server
npm run dev
```

The backend will run on `http://localhost:5000`

### Start the Frontend

Open a new terminal:

```bash
cd client
npm run dev
```

The frontend will run on `http://localhost:3000`

## Twilio Webhook Configuration

For production deployment, you need to configure Twilio webhooks:

1. Go to your Twilio Console
2. Navigate to your phone number settings
3. Set the Voice webhook URL to: `https://your-server-url/api/twilio/voice`
4. Set the Status callback URL to: `https://your-server-url/api/twilio/status`

## API Endpoints

### Survey API

- `POST /api/survey` - Submit a new survey
- `GET /api/survey` - Get all surveys (with pagination)
- `GET /api/survey/:id` - Get survey by ID

### Dashboard API

- `GET /api/dashboard/analytics` - Get dashboard analytics
- `GET /api/dashboard/data` - Get dashboard data (with pagination and filters)
- `GET /api/dashboard/download/csv` - Download survey responses as CSV
- `GET /api/dashboard/call-logs` - Get call logs (with pagination)

### Call API

- `POST /api/calls/retry/:id` - Retry a failed call
- `POST /api/calls/retry-all` - Retry all failed calls
- `DELETE /api/calls/:id` - Delete a survey

### Twilio Webhooks

- `POST /api/twilio/voice` - Handle incoming call (when call is answered)
- `POST /api/twilio/gather` - Handle user response (gather digits)
- `POST /api/twilio/status` - Handle call status updates

## Deployment

### Frontend Deployment (Vercel)

1. Install Vercel CLI:

```bash
npm install -g vercel
```

2. Deploy from the client directory:

```bash
cd client
vercel
```

3. Follow the prompts and set environment variables:
   - `VITE_API_URL`: Your deployed backend URL

### Backend Deployment (Render or Railway)

#### Option A: Render

1. Create a `render.yaml` file in the server directory:

```yaml
services:
  - type: web
    name: ai-survey-call-backend
    env: node
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: PORT
        value: 10000
      - key: MONGODB_URI
        value: your_mongodb_atlas_uri
      - key: TWILIO_ACCOUNT_SID
        value: your_twilio_account_sid
      - key: TWILIO_AUTH_TOKEN
        value: your_twilio_auth_token
      - key: TWILIO_PHONE_NUMBER
        value: your_twilio_phone_number
      - key: OWNER_PHONE_NUMBER
        value: your_owner_phone_number
      - key: SERVER_URL
        value: https://your-render-app-url.onrender.com
      - key: CLIENT_URL
        value: https://your-vercel-app-url.vercel.app
      - key: OPENAI_API_KEY
        value: your_openai_api_key
```

2. Push your code to GitHub
3. Connect your GitHub repository to Render
4. Deploy the service

#### Option B: Railway

1. Install Railway CLI:

```bash
npm install -g @railway/cli
```

2. Login and deploy:

```bash
railway login
cd server
railway init
railway up
```

3. Add environment variables in the Railway dashboard

### Database Deployment (MongoDB Atlas)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a database user
3. Whitelist your deployment IP addresses
4. Update your backend deployment with the MongoDB connection string

### Twilio Webhook Configuration for Production

After deploying your backend:

1. Update Twilio webhook URLs to point to your production backend
2. Test the webhooks to ensure they're working correctly

## Security Considerations

- Never commit `.env` files to version control
- Use strong, unique passwords for database users
- Enable IP whitelisting in MongoDB Atlas
- Use HTTPS in production
- Implement authentication for the admin dashboard (not included in this version)
- Regularly update dependencies
- Use environment-specific configurations

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running locally
   - Check your connection string in `.env`
   - Verify IP whitelisting if using MongoDB Atlas

2. **Twilio Webhook Not Working**
   - Ensure your server URL is publicly accessible
   - Use ngrok for local development
   - Check Twilio webhook configuration
   - Verify the webhook URL is correct

3. **CORS Errors**
   - Check `CLIENT_URL` in backend `.env`
   - Ensure CORS is configured correctly in `server.js`

4. **Call Not Initiating**
   - Verify Twilio credentials
   - Check Twilio account balance
   - Ensure phone number is verified (for trial accounts)
   - Check server logs for errors

## Development

### Adding New Features

1. Backend: Add routes in `routes/`, controllers in `controllers/`, and models in `models/`
2. Frontend: Add components in `client/src/components/` and pages in `client/src/pages/`
3. Services: Add external service integrations in `services/`

### Testing

```bash
# Backend tests (add test files)
cd server
npm test

# Frontend tests (add test files)
cd client
npm test
```

## License

This project is for educational purposes.

## Support

For issues and questions, please create an issue in the repository.

## Acknowledgments

- Twilio for Voice API
- OpenAI for AI capabilities
- MongoDB for database
- React and Tailwind CSS for frontend
"# ai_call_assistance" 
