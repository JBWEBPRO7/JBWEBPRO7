# BookingCalendar - Sistema de Gestión de Calendarios y Reservas

Sistema completo de gestión de calendarios y reservas con integración de IA, notificaciones por email y webhooks.

## Características Principales

- **Sistema Multi-tenant**: Cuenta de administrador que gestiona múltiples subcuentas de clientes
- **Calendario Público**: URL única para cada cliente (`/calendar/{slug}`)
- **Widget Embebible**: Código iframe para integrar el calendario en cualquier sitio web
- **API REST**: Endpoints para integración con agentes de IA (Flowise, n8n)
- **Notificaciones Email**: Configuración SMTP personalizada por cliente
- **Webhooks**: Notificaciones a sistemas externos (Telegram, Slack, etc.)
- **Gestión de Servicios**: Cada cliente puede crear y gestionar sus servicios
- **Horarios Personalizables**: Configuración de horarios de trabajo por día
- **Reservas en Tiempo Real**: Sistema de slots disponibles con validación de conflictos

## Requisitos Previos

- Node.js 18+
- PostgreSQL 14+
- npm o yarn

## Instalación

### 1. Clonar el repositorio

\`\`\`bash
git clone <repository-url>
cd JBWEBPRO7
\`\`\`

### 2. Instalar dependencias

\`\`\`bash
npm install
\`\`\`

### 3. Configurar variables de entorno

Copia el archivo de ejemplo y edítalo con tus credenciales:

\`\`\`bash
cp .env.example .env
\`\`\`

Edita el archivo \`.env\`:

\`\`\`env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/bookingcalendar?schema=public"

# NextAuth
NEXTAUTH_SECRET="tu-clave-secreta-aleatoria-aqui"
NEXTAUTH_URL="http://localhost:3000"

# Default Admin
DEFAULT_ADMIN_EMAIL="admin@example.com"
DEFAULT_ADMIN_PASSWORD="admin123"

# SMTP Configuration (Opcional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="tu-email@gmail.com"
SMTP_PASSWORD="tu-app-password"
SMTP_FROM="noreply@tudominio.com"
\`\`\`

**Importante**: Para generar un \`NEXTAUTH_SECRET\` seguro:

\`\`\`bash
openssl rand -base64 32
\`\`\`

### 4. Configurar la base de datos

\`\`\`bash
# Ejecutar migraciones y seed
npm run setup

# O manualmente:
npx prisma migrate dev
npm run db:seed
\`\`\`

### 5. Iniciar el servidor de desarrollo

\`\`\`bash
npm run dev
\`\`\`

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Credenciales por Defecto

Después de ejecutar el seed:

**Administrador:**
- Email: \`admin@example.com\`
- Contraseña: \`admin123\`

**Cliente Demo:**
- Email: \`demo@example.com\`
- Contraseña: \`demo123\`
- URL del calendario: [http://localhost:3000/calendar/demo-clinic](http://localhost:3000/calendar/demo-clinic)

## Estructura del Proyecto

\`\`\`
/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── auth/                 # Autenticación (NextAuth)
│   │   ├── admin/                # Endpoints para administrador
│   │   ├── bookings/             # Gestión de reservas
│   │   ├── services/             # Gestión de servicios
│   │   ├── calendar/             # Consulta de disponibilidad
│   │   └── client/               # Endpoints para clientes
│   ├── dashboard/                # Dashboards
│   │   ├── admin/                # Dashboard de administrador
│   │   └── client/               # Dashboard de cliente
│   ├── calendar/[slug]/          # Vista pública del calendario
│   ├── embed/[slug]/             # Widget embebible
│   └── api-docs/                 # Documentación de API
├── components/                   # Componentes React
├── lib/                          # Utilidades y configuración
│   ├── prisma.ts                 # Cliente de Prisma
│   ├── auth.ts                   # Configuración de NextAuth
│   ├── email.ts                  # Utilidades de email
│   ├── webhook.ts                # Sistema de webhooks
│   └── utils.ts                  # Utilidades generales
├── prisma/                       # Schema y migraciones de Prisma
│   ├── schema.prisma             # Definición del schema
│   └── seed.ts                   # Datos iniciales
└── types/                        # Tipos TypeScript
\`\`\`

## Uso

### Panel de Administrador

1. Inicia sesión como administrador
2. Crea nuevos clientes desde el dashboard
3. Cada cliente recibe:
   - Credenciales de acceso
   - URL única para su calendario
   - Dashboard para configuración

### Panel de Cliente

Los clientes pueden:

1. **Configurar Servicios**: Crear servicios con duración y precio
2. **Configurar Horarios**: Establecer horarios de trabajo por día
3. **Gestionar Reservas**: Ver y administrar todas las reservas
4. **Configurar SMTP**: Email personalizado para notificaciones
5. **Configurar Webhooks**: Integrar con Telegram, Slack, etc.
6. **Generar API Keys**: Para integración con agentes de IA

### Calendario Público

URL: \`/calendar/{slug}\`

Los usuarios pueden:
- Ver servicios disponibles
- Seleccionar fecha y hora
- Realizar reservas en tiempo real
- Recibir confirmación por email

### Widget Embebible

Código para embeber en sitios web:

\`\`\`html
<iframe
  src="http://tu-dominio.com/embed/{slug}"
  width="100%"
  height="600"
  frameborder="0">
</iframe>
\`\`\`

## Integración con Agentes de IA

### Flowise / n8n

1. Genera una API Key desde el dashboard del cliente
2. Usa los siguientes endpoints:

**Consultar servicios disponibles:**
\`\`\`bash
GET /api/services?clientSlug=demo-clinic
\`\`\`

**Consultar slots disponibles:**
\`\`\`bash
GET /api/calendar/available-slots?clientSlug=demo-clinic&serviceId={id}&date=2025-11-10
\`\`\`

**Crear una reserva:**
\`\`\`bash
POST /api/bookings
Headers:
  X-API-Key: tu_api_key
Body:
{
  "clientSlug": "demo-clinic",
  "serviceId": "service_id",
  "customerName": "Juan Pérez",
  "customerEmail": "juan@email.com",
  "customerPhone": "+34600000000",
  "startTime": "2025-11-10T09:00:00.000Z",
  "notes": "Primera visita",
  "metadata": {
    "source": "flowise",
    "agentId": "agent_123"
  }
}
\`\`\`

**Listar reservas:**
\`\`\`bash
GET /api/bookings
Headers:
  X-API-Key: tu_api_key
\`\`\`

### Ejemplo de Integración con Flowise

1. Crea un nuevo workflow en Flowise
2. Añade un nodo HTTP Request:
   - Method: POST
   - URL: \`http://tu-dominio.com/api/bookings\`
   - Headers: \`X-API-Key: tu_api_key\`
   - Body: JSON con los datos de la reserva

3. El agente puede extraer información del usuario conversando y crear la reserva automáticamente

## Webhooks

### Configurar un Webhook

Desde el dashboard del cliente:

1. Ve a "Configurar Webhooks"
2. Añade un nuevo webhook con:
   - Nombre descriptivo
   - URL del endpoint
   - Eventos a escuchar
   - Headers personalizados (opcional)

### Eventos Disponibles

- \`booking.created\` - Cuando se crea una nueva reserva
- \`booking.cancelled\` - Cuando se cancela una reserva
- \`booking.confirmed\` - Cuando se confirma una reserva
- \`booking.completed\` - Cuando se completa una reserva

### Ejemplo: Webhook para Telegram

\`\`\`json
{
  "name": "Notificación Telegram",
  "url": "https://api.telegram.org/bot{BOT_TOKEN}/sendMessage",
  "events": ["booking.created", "booking.cancelled"],
  "headers": {
    "Content-Type": "application/json"
  }
}
\`\`\`

El payload recibido será:

\`\`\`json
{
  "event": "booking.created",
  "timestamp": "2025-11-05T10:00:00.000Z",
  "webhookId": "webhook_123",
  "data": {
    "booking": {
      "id": "booking_789",
      "startTime": "2025-11-10T09:00:00.000Z",
      "service": { "name": "Consulta General" }
    },
    "customer": {
      "name": "Juan Pérez",
      "email": "juan@email.com",
      "phone": "+34600000000"
    }
  }
}
\`\`\`

## Configuración de Email SMTP

### Gmail

1. Activa la verificación en 2 pasos en tu cuenta de Gmail
2. Genera una "Contraseña de aplicación" en [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Configura en el dashboard:
   - Host: \`smtp.gmail.com\`
   - Port: \`587\`
   - Secure: No
   - Username: tu email de Gmail
   - Password: la contraseña de aplicación generada

### Otros proveedores

- **SendGrid**: smtp.sendgrid.net (puerto 587)
- **Mailgun**: smtp.mailgun.org (puerto 587)
- **Amazon SES**: email-smtp.us-east-1.amazonaws.com (puerto 587)

## Comandos Útiles

\`\`\`bash
# Desarrollo
npm run dev              # Iniciar servidor de desarrollo

# Base de datos
npm run db:migrate       # Ejecutar migraciones
npm run db:seed          # Poblar con datos de ejemplo
npm run db:studio        # Abrir Prisma Studio (GUI)
npm run setup            # Configurar todo (migrate + seed)

# Producción
npm run build            # Construir para producción
npm start                # Iniciar en producción
\`\`\`

## Despliegue en Producción

### Vercel (Recomendado)

1. Crea una base de datos PostgreSQL (Vercel Postgres, Supabase, etc.)
2. Conecta tu repositorio a Vercel
3. Configura las variables de entorno
4. Vercel ejecutará automáticamente las migraciones

### Docker

Próximamente...

### Variables de Entorno en Producción

Asegúrate de configurar:
- \`DATABASE_URL\`: URL de PostgreSQL
- \`NEXTAUTH_SECRET\`: Clave secreta aleatoria
- \`NEXTAUTH_URL\`: URL de tu dominio
- Variables SMTP si usas email

## Documentación de la API

Una vez iniciado el servidor, visita:

[http://localhost:3000/api-docs](http://localhost:3000/api-docs)

## Soporte y Contribución

Para reportar problemas o solicitar funcionalidades, abre un issue en el repositorio.

## Licencia

MIT License

## Próximas Funcionalidades

- [ ] Integración con Google Calendar
- [ ] Pagos con Stripe
- [ ] Recordatorios automáticos por SMS
- [ ] Dashboard con estadísticas avanzadas
- [ ] Aplicación móvil
- [ ] Multi-idioma
- [ ] Exportación de datos a Excel/CSV

---

Desarrollado con Next.js, Prisma, PostgreSQL y mucho ☕
