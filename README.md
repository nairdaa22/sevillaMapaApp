# Guía de Turismo de Sevilla 💃

> "Descubre Sevilla como nunca antes. Una experiencia interactiva que combina historia, tecnología e inteligencia artificial."

---

### 📋 Información del Proyecto

| Ítem | Detalle |
| :--- | :--- |
| **Autor** | Adrián Martín Borrego |
| **Versión** | 1.0.3 |
| **Fecha de Creación** | Febrero 2026 |
| **Última Actualización** | 18 de Febrero de 2026 |
| **Licencia** | MIT |

---

## 📖 Descripción de la Aplicación

Esta aplicación es una guía turística completa para dispositivos móviles, construida con **React Native** y **Expo**. Su objetivo es modernizar la experiencia turística en Sevilla ofreciendo:
* **Mapas en tiempo real** con geolocalización precisa.
* **Audioguías inmersivas** (Text-to-Speech) que narran la historia de cada monumento.
* **Asistente Virtual (IA)** integrado con Rasa para resolver dudas 24/7.
* **Gamificación básica**: Check-in en monumentos y seguimiento de progreso.

## 🚀 Características Principales

### Experiencia de Usuario (App)
* **Navegación GPS**: Visualización de rutas y paradas en el mapa.
* **Reproductor de Audio**: Controles de Play/Stop para escuchar las explicaciones.

### Panel de Administración
* **Gestión de Contenido**: CRUD completo de Tours y Paradas.
* **Seguridad**: Rutas protegidas para administradores mediante Supabase Auth.

## 🛠️ Stack Tecnológico

| Componente | Tecnología | Uso Principal |
| :--- | :---: | :--- |
| **Frontend** | React Native (Expo) | Interfaz de Usuario y Lógica nativa |
| **Backend** | Supabase | Base de Datos, Auth y Almacenamiento |
| **IA / NLP** | Rasa | Motor del Asistente Virtual |
| **Mapas** | Google Maps API | Renderizado de mapas y marcadores |

## 📦 Guía de Instalación

Sigue estos pasos para desplegar el proyecto en tu entorno local.

### Requisitos Previos
1.  **Node.js** (v14 o superior).
2.  **Expo CLI**: `npm install -g expo-cli`.
3.  **Cuenta de Supabase** (con las tablas creadas).
4.  **Python 3.8+** (para ejecutar el servidor de Rasa).

### Pasos de Instalación

1.  **Clonar el repositorio:**
    ```bash
    git clone [https://github.com/tuusuario/guia-turismo-sevilla.git](https://github.com/tuusuario/guia-turismo-sevilla.git)
    cd guia-turismo-sevilla
    ```

2.  **Instalar dependencias de Javascript:**
    ```bash
    npm install
    # O si usas yarn:
    yarn install
    ```

3.  **Instalar dependencias nativas específicas:**
    ```bash
    npx expo install expo-location expo-speech react-native-maps @react-navigation/native
    ```

## ⚙️ Configuración

Crea un archivo `.env` en la raíz o configura las variables en tu código:

1.  **Supabase**: Copia tu `URL` y `ANON_KEY` en `src/services/supabase.ts`.
2.  **Google Maps**: Añade tu API Key en `app.json` (sección `android.config.googleMaps`).


Abre la terminal integrada (`Ctrl + ñ` o *Terminal > New Terminal*) y ejecuta:

```bash
source .venv/bin/activate
```

## ▶️ Guía de Ejecución

### 1. Iniciar el Servidor de IA (Rasa)
Abre una terminal en la carpeta `rasa/` y ejecuta:
```bash
rasa run --enable-api --cors "*"
```
(Asegúrate de haber entrenado el modelo antes con rasa train)

### 2. Iniciar la Aplicación Móvil
Abre una nueva terminal en la raíz del proyecto y ejecuta:

```Bash
npx expo start
```

* Presiona a para abrir en Android Emulator.
* Presiona i para abrir en iOS Simulator.
* Escanea el código QR con la app Expo Go en tu móvil físico.


## 🗄️ Estructura de Base de Datos


El proyecto utiliza PostgreSQL (vía Supabase) con las siguientes tablas clave:

* users: Gestión de usuarios y roles.
* tours: Catálogo de rutas disponibles.
* stops: Puntos de interés geolocalizados vinculados a un tour.
* tour_progress: Tabla relacional para guardar el progreso del usuario.