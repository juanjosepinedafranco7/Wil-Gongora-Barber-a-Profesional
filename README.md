# Will Góngora Barbería Profesional

Sitio web con agenda compartida. El servidor Node.js sirve la página y expone una API REST. SQLite persiste las reservas y evita que dos clientes obtengan horarios que se cruzan.

## Ejecutar localmente

Requiere Node.js 24 o superior.

```sh
npm start
```

Abre `http://localhost:3000`. La base de datos se crea en `data/appointments.sqlite` automáticamente. Define `PORT` o `DATA_DIR` para cambiar el puerto o la ruta de almacenamiento.

## Despliegue con Railway

1. Crea un servicio nuevo desde este repositorio. Railway detecta el `Dockerfile`.
2. Añade un volumen persistente y móntalo en `/data`.
3. Railway proporciona `PORT`; el servidor lo usa automáticamente. La variable `DATA_DIR` ya está definida como `/data` en la imagen.
4. Asocia un dominio al servicio. La página y la API deben usar el mismo dominio.

No uses un filesystem efímero para producción: los datos SQLite deben quedar en el volumen persistente. Mantén una sola instancia de servidor con SQLite local; para escalar a varias instancias, cambia a PostgreSQL.

## API

- `GET /api/health`: estado del servidor.
- `GET /api/availability?date=AAAA-MM-DD`: horas bloqueadas en esa fecha.
- `POST /api/bookings`: guarda una solicitud y bloquea el horario. Responde `409` si el espacio se ocupó concurrentemente.

Las solicitudes quedan como `pending` y bloquean 30 minutos. El cliente abre WhatsApp para confirmar manualmente; Google Calendar y Apple Calendar permiten añadir la cita al calendario personal. La sincronización automática con el calendario del negocio requiere credenciales OAuth de Google o una cuenta/calendario conectado.

## Datos y operación

La base contiene datos de contacto y dirección de clientes. Protege el volumen y sus copias de seguridad. No compartas el archivo de base de datos públicamente. El esquema está en `server.js` y se inicializa al arrancar.
