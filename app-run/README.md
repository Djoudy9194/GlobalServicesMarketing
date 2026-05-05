# Global Services Marketing CRM

CRM full-stack para una agencia de marketing digital construido con Next.js App Router, Supabase Auth/Postgres y automatización de follow-ups.

## Arquitectura

- Frontend público en `/` y `/contact` para captación de leads.
- Área admin protegida por middleware en `/admin/*`.
- API routes tipadas con validación Zod para contacto, leads, notas, actividades y workers.
- Capa de servicios en `src/lib/services/*` para scoring, SLA, asignación y seguimiento.
- Persistencia y seguridad mediante migraciones SQL y políticas RLS de Supabase.

## Setup local

1. Instala dependencias.

```bash
npm install
```

2. Crea tu archivo de entorno a partir de `.env.example`.

3. Ejecuta las migraciones en tu proyecto Supabase.

```bash
supabase db push
```

Si trabajas con SQL directo, aplica en orden:

1. `supabase/migrations/001_create_leads_table.sql`
2. `supabase/migrations/002_crm_schema.sql`

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run test
```

## Flujo de datos

- `/contact` crea un lead, calcula `priority_score`, asigna owner, registra actividad inicial y programa follow-up.
- `/admin/dashboard` muestra KPIs, resumen de pipeline, cola de follow-ups y actividad reciente.
- `/admin/leads` soporta filtros, orden y paginación básica.
- `/admin/leads/[id]` permite editar el lead, añadir notas y revisar timeline.

## Variables requeridas

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CRON_SECRET`
- `CRM_DEFAULT_ASSIGNEES`

## Cron en Vercel

Ejemplo de invocación segura:

```json
{
  "crons": [
    {
      "path": "/api/cron/follow-ups",
      "schedule": "0 * * * *"
    }
  ]
}
```

Envía `Authorization: Bearer $CRON_SECRET` desde el job o mediante un proxy/serverless seguro.

## Checklist de despliegue

1. Configura todas las variables del entorno.
2. Ejecuta las migraciones antes del primer deploy.
3. Crea usuarios admin en Supabase Auth con `user_metadata.role = "admin"`.
4. Verifica el endpoint cron con `CRON_SECRET`.
5. Ejecuta `npm run build` y `npm run test` antes de publicar.

## Troubleshooting

- Si `/admin/*` redirige siempre al login, revisa que el usuario tenga `user_metadata.role = "admin"`.
- Si las rutas admin devuelven 500, valida `SUPABASE_SERVICE_ROLE_KEY`.
- Si el cron devuelve 401, confirma el header `Authorization` y el valor de `CRON_SECRET`.
- Si el build falla por imports `@/`, revisa `tsconfig.json` y reinicia el servidor de TypeScript.

## Notas de rollback

- La migración `002_crm_schema.sql` se puede revertir eliminando tablas `lead_notes`, `lead_activities`, `lead_follow_ups`, `assignment_rules` y las columnas añadidas a `leads`.
- Si reviertes producción, quita primero las políticas RLS dependientes para evitar errores por objetos huérfanos.