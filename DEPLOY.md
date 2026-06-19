# Deploy, autenticación (@usuario) y multiplayer

Guía para llevar **CICA World** a producción, dar a la gente un usuario
`@handle`, y (cuando quieras) convertirlo en una experiencia multijugador donde
dos o más personas se ven e interactúan en el mismo campus.

> Resumen rápido:
> 1. **Hosting estático** del frontend (Vercel / Netlify / Cloudflare Pages).
> 2. **Auth** con Clerk o Supabase para tener `@usuario`.
> 3. **Multiplayer** = un *servidor de tiempo real* aparte (Colyseus / PartyKit /
>    Socket.IO) que sincroniza posiciones. El frontend de aquí ya está listo
>    para conectarse a él.

---

## 1. Build de producción

El proyecto es una SPA de Vite. Build local:

```bash
bun install
bun run build      # genera dist/
bun run preview    # prueba el build localmente
```

`dist/` es 100% estático: HTML + JS + assets. Se puede subir a cualquier CDN.

### Opción A — Vercel (recomendado, cero config)

1. Sube el repo a GitHub.
2. En [vercel.com](https://vercel.com) → *New Project* → importa el repo.
3. Framework preset: **Vite**. Build command `bun run build` (o `npm run build`),
   output `dist`.
4. Deploy. Cada `git push` re-despliega solo.

### Opción B — Netlify

- Build command: `bun run build`
- Publish directory: `dist`
- Añade un archivo `public/_redirects` con `/* /index.html 200` para que las
  rutas del cliente no den 404.

### Opción C — Cloudflare Pages

- Igual que arriba; build `bun run build`, output `dist`.

> Nota de rendimiento: el bundle ya está dividido (`three`, `rapier`, `drei` en
> chunks aparte vía `vite.config.ts`). El CDN los cachea de forma independiente.

---

## 2. Autenticación con `@usuario`

Para que la gente entre con un usuario (`@ana`, `@luis`…) necesitas un proveedor
de identidad. Dos caminos sencillos:

### Opción A — Clerk (la más rápida para "@handles")

1. Crea proyecto en [clerk.com](https://clerk.com); activa **Username** como
   identificador (ahí vive el `@handle`).
2. Instala:
   ```bash
   bun add @clerk/clerk-react
   ```
3. Envuelve la app en `src/main.tsx`:
   ```tsx
   import { ClerkProvider } from '@clerk/clerk-react'

   const KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

   createRoot(document.getElementById('root')!).render(
     <ClerkProvider publishableKey={KEY}>
       <App />
     </ClerkProvider>,
   )
   ```
4. Puerta de entrada antes del campus (ej. en `LoadingScreen`):
   ```tsx
   import { SignedIn, SignedOut, SignInButton, useUser } from '@clerk/clerk-react'

   <SignedOut><SignInButton /></SignedOut>
   <SignedIn>{/* botón "Personaliza y entra" */}</SignedIn>
   ```
5. El handle:
   ```tsx
   const { user } = useUser()
   const handle = '@' + user?.username
   ```
   Guárdalo y muéstralo sobre el avatar (un `<Text>`/`<Billboard>` en
   `CicaCharacter`) y úsalo como identidad en multiplayer (sección 3).

Variables de entorno (Vercel → Settings → Environment Variables):
```
VITE_CLERK_PUBLISHABLE_KEY=pk_live_...
```

### Opción B — Supabase Auth (si quieres también base de datos)

```bash
bun add @supabase/supabase-js
```
```ts
import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)
```
- Login con email/OAuth (`supabase.auth.signInWithOAuth({ provider: 'google' })`).
- Guarda el `username`/`@handle` y la configuración del avatar (el objeto de
  `avatarStore`) en una tabla `profiles`, para que el look persista entre
  dispositivos en vez de solo `localStorage`.

> ⚠️ **Importante:** nunca pongas datos sensibles (passwords, llaves privadas)
> en el código del cliente. Solo van las llaves *públicas* (`anon` /
> `publishable`). Las llaves secretas viven en el servidor.

---

## 3. Multiplayer (dos+ personas en el mismo mapa)

El render 3D corre en el navegador de cada persona; lo único que hay que
compartir es **estado**: dónde está cada jugador, hacia dónde mira, su avatar y
en qué mundo/sección está. Eso necesita un **servidor de tiempo real** (WebSocket).
No se puede hacer "solo con hosting estático".

### Arquitectura

```
   Navegador A ─┐                        ┌─ Navegador B
   (este app)   │   WebSocket (estado)   │   (este app)
                ├──────► Servidor ◄───────┤
   Navegador C ─┘     (Colyseus/PartyKit) └─ Navegador D
                          │
                  (opcional) Supabase/DB para perfiles
```

- **Tu cliente** envía ~10–20 veces por segundo: `{ id, x, z, facing, gait, avatar, world }`.
- **El servidor** reenvía a todos los demás en la misma sala.
- **Cada cliente** dibuja un avatar "remoto" por cada otro jugador.

### Opción A — PartyKit (la más simple para empezar)

```bash
bun add partysocket
bun add -d partykit
```
Servidor `party/server.ts`:
```ts
import type * as Party from 'partykit/server'

export default class World implements Party.Server {
  constructor(readonly room: Party.Room) {}
  onMessage(message: string, sender: Party.Connection) {
    // reenvía la posición a todos menos al emisor
    this.room.broadcast(message, [sender.id])
  }
  onClose(conn: Party.Connection) {
    this.room.broadcast(JSON.stringify({ type: 'leave', id: conn.id }))
  }
}
```
Cliente (nuevo `src/systems/net.ts`):
```ts
import PartySocket from 'partysocket'
export const socket = new PartySocket({ host: 'TU-PROYECTO.partykit.dev', room: 'campus' })
```
- En `Player.tsx`, dentro del `useFrame`, manda `socket.send(JSON.stringify({...}))`
  con un throttle (cada ~60–80 ms).
- Un componente `RemotePlayers` escucha `socket.addEventListener('message', ...)`,
  guarda un `Map<id, state>` y renderiza un `<CicaCharacter>` por cada jugador
  remoto (reusa el mismo componente, alimentándolo con el avatar recibido).

Deploy del servidor: `bunx partykit deploy`.

### Opción B — Colyseus (salas con estado autoritativo)

Mejor si quieres lógica de servidor (anti-cheat, eventos, límites de sala).
- Servidor Node con `colyseus`, define un `Room` con un `Schema` que tenga un
  `MapSchema<PlayerState>`.
- Cliente: `bun add colyseus.js`, `client.joinOrCreate('campus')`, escuchas
  `room.state.players.onAdd/onRemove/onChange`.
- Deploy del servidor en Railway / Fly.io / Render (necesita un proceso Node
  siempre vivo, no sirve un host estático).

### Opción C — Socket.IO (control total)

Servidor Express + `socket.io`, eventos `move` / `join` / `leave`. Más manual,
pero sin dependencias de plataforma.

### Cómo encaja con lo que ya existe

| Pieza del proyecto              | Qué aporta al multiplayer                          |
|---------------------------------|----------------------------------------------------|
| `systems/playerRef.ts`          | Ya expone `playerPosition` + `playerState` (facing, gait…) → es justo lo que se envía por la red. |
| `store/avatarStore.ts`          | El `config` del avatar se manda una vez al unirse, para dibujar a cada quien con su look. |
| `store/gameStore.ts` → `world`  | Indica en qué sala/sub-mundo está cada quien (solo ves a los que están en tu mismo `world`). |
| `components/CicaCharacter.tsx`  | Reutilizable tal cual para los avatares remotos (acepta un `config`). |

### Esbozo de jugadores remotos

```tsx
// src/components/RemotePlayers.tsx (pseudo)
function RemotePlayers() {
  const [players, setPlayers] = useState<Map<string, RemoteState>>(new Map())
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const p = JSON.parse(e.data)
      setPlayers((m) => new Map(m).set(p.id, p))
    }
    socket.addEventListener('message', onMsg)
    return () => socket.removeEventListener('message', onMsg)
  }, [])
  return [...players.values()].map((p) => (
    <group key={p.id} position={[p.x, 0, p.z]} rotation={[0, p.facing, 0]}>
      {/* alimenta un CicaCharacter con p.avatar */}
    </group>
  ))
}
```

> Para que se vea fluido, **interpola** la posición remota (lerp hacia el último
> valor recibido) en lugar de saltar a cada paquete.

---

## 4. Checklist de producción

- [ ] `bun run build` sin errores; `bun run preview` se ve bien.
- [ ] Frontend desplegado (Vercel/Netlify/CF Pages) con HTTPS.
- [ ] Variables de entorno `VITE_*` configuradas en el panel del host.
- [ ] (Auth) Clerk/Supabase con **username** activado → `@handle`.
- [ ] (Persistencia) avatar guardado en DB por usuario (opcional; ya persiste en `localStorage`).
- [ ] (Multiplayer) servidor de tiempo real desplegado y su URL en `net.ts`.
- [ ] Probar en móvil (joystick) y desktop (WASD + mouse).

---

## 5. Notas

- El frontend **no** necesita servidor para el modo de un jugador: es estático.
- El multiplayer **sí** necesita un proceso siempre encendido (no estático).
- Mantén las llaves secretas fuera del cliente; aquí solo usamos llaves públicas.
- Si solo quieres "presencia" ligera (ver quién está conectado, sin avatares en
  vivo), PartyKit o Supabase Realtime bastan y son muy baratos.
