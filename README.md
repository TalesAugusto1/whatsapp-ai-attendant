# 🤖 WhatsApp AI Attendant

An intelligent virtual assistant for WhatsApp Business with automated scheduling, FAQ responses, and human handoff capabilities.

![WhatsApp AI Attendant Cover](docs/screenshots/00-cover.png)

---

## ✨ Features

### 💬 Intelligent Chat Interface
- **WhatsApp-style UI** with message bubbles, typing indicators, and read receipts
- **Automated FAQ responses** for common questions (hours, location, pricing, insurance)
- **AI-powered responses** with OpenAI GPT integration (optional)
- **Rule-based fallback** - works perfectly without API keys

![FAQ Hours](docs/screenshots/01-faq-hours.png)
![FAQ Pricing](docs/screenshots/02-faq-pricing.png)

### 📅 Automated Appointment Scheduling
- **Service selection** from predefined list
- **Available time slots** presentation
- **Booking confirmation** with automatic reminders
- **Customer data collection** (name, service, date, time)

![Services Selection](docs/screenshots/03-servicos.png)
![Appointment Booking](docs/screenshots/04-agendamento.png)
![Appointment Reminder](docs/screenshots/05-lembrete.png)

### 👤 Human Handoff
- **Automatic detection** of requests for human assistance
- **Status management** (bot/waiting/human)
- **Smooth transition** from bot to live attendant

![Human Transfer](docs/screenshots/06-transferencia.png)

### 🎯 Attendant Dashboard
- **Conversation inbox** with status indicators
- **Appointment management** with full booking details
- **Response interface** to take over conversations
- **Real-time updates** every 5 seconds

![Attendant Panel](docs/screenshots/07-painel-agendamentos.png)

### 🔌 WhatsApp Cloud API Ready
- Webhook endpoint at `/api/webhook` ready for integration
- Token verification configured
- Production-ready structure

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/TalesAugusto1/whatsapp-ai-attendant.git
cd whatsapp-ai-attendant

# Install dependencies
npm install

# Run development server
npm run dev
```

Access the application:
- **Customer Chat**: http://localhost:3000
- **Attendant Panel**: http://localhost:3000/attendant
- **Dashboard**: http://localhost:3000/dashboard

### Optional: Enable AI Responses

Create a `.env.local` file:

```bash
OPENAI_API_KEY=sk-your-api-key-here
```

**Note**: The bot works perfectly without an API key using intelligent rule-based responses.

---

## 🏗️ Architecture

### Tech Stack
- **Next.js 15** (App Router) with TypeScript
- **Tailwind CSS** for styling
- **SQLite** (better-sqlite3) for local persistence
- **Lucide React** for icons
- **OpenAI API** (optional) for AI responses

### Project Structure
```
├── app/
│   ├── api/
│   │   ├── chat/           # Customer chat endpoint
│   │   ├── attendant/      # Attendant panel endpoints
│   │   └── webhook/        # WhatsApp Cloud API webhook
│   ├── attendant/          # Attendant panel UI
│   ├── chat/               # Customer chat UI
│   └── dashboard/          # Metrics dashboard
├── lib/
│   ├── db.ts               # SQLite database setup
│   └── bot.ts              # Bot logic and processing
└── docs/
    └── screenshots/        # Application screenshots
```

---

## 🔗 WhatsApp Cloud API Integration

### 1. Configure Webhook

In Meta for Developers console:
```
Webhook URL: https://your-domain.com/api/webhook
Verify Token: [set in WHATSAPP_VERIFY_TOKEN]
```

### 2. Environment Variables

Create `.env.local` for production:
```bash
OPENAI_API_KEY=sk-...                    # Optional
WHATSAPP_VERIFY_TOKEN=your_token         # Required
WHATSAPP_PHONE_NUMBER_ID=your_phone_id   # Required
WHATSAPP_ACCESS_TOKEN=your_access_token  # Required
```

### 3. Code Integration

The `/api/webhook` endpoint validates tokens automatically. For production:
- Process incoming messages in the POST handler
- Call `processMessage()` from `lib/bot.ts`
- Send responses using WhatsApp Cloud API

**Documentation**: [WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api)

---

## 📊 Knowledge Base

The bot's knowledge base is editable in `lib/db.ts`. Default categories include:
- Business hours
- Location and address
- Services and pricing
- Accepted insurance
- Payment methods
- Facility information

---

## 🎨 Customization

### Adapt to Your Business

1. **Branding**: Update business name in `app/layout.tsx` and components
2. **Knowledge Base**: Edit the `knowledge` array in `lib/db.ts`
3. **Services**: Modify the `services` array in `lib/bot.ts`
4. **Available Slots**: Adjust `availableSlots` in `lib/bot.ts`
5. **Styling**: Customize colors in `tailwind.config.ts`

---

## 🛠️ Commands

```bash
# Development
npm run dev

# Production build
npm run build
npm start

# Linting
npm run lint
```

---

## 📝 License

MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Tales Augusto**

GitHub: [@TalesAugusto1](https://github.com/TalesAugusto1)

---

## 🌍 Versão em Português

Este é um assistente virtual inteligente para WhatsApp Business com agendamento automatizado e painel de atendimento.

### Recursos Principais
- Interface de chat estilo WhatsApp
- Respostas automáticas para perguntas frequentes
- Agendamento automatizado de serviços
- Transferência para atendente humano
- Painel de gerenciamento completo
- Integração com WhatsApp Cloud API

### Instalação
```bash
git clone https://github.com/TalesAugusto1/whatsapp-ai-attendant.git
cd whatsapp-ai-attendant
npm install
npm run dev
```

Acesse:
- **Chat do Cliente**: http://localhost:3000
- **Painel do Atendente**: http://localhost:3000/attendant

Para mais detalhes, veja a documentação completa em inglês acima.

---

**Built for small businesses with ❤️**
