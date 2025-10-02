# Descripción General del Proyecto: eStoreFront

**eStoreFront** es una aplicación de comercio electrónico moderna, responsiva y multilingüe. Su objetivo es ofrecer una experiencia de compra fluida y visualmente atractiva, desde la exploración de productos hasta la gestión del carrito de compras, todo ello respaldado por una base de código robusta y escalable.

---

### 1. Stack Tecnológico y Arquitectura

*   **Framework Principal:** **Next.js 15 (con App Router)**. Esta es la pieza central. Usamos el App Router porque permite una arquitectura híbrida:
    *   **Componentes de Servidor (Server Components)**: Por defecto, las páginas como la de inicio o la de detalle del producto se renderizan en el servidor. Esto es excelente para el SEO y para la velocidad de carga inicial, ya que el usuario recibe HTML ya listo para mostrar.
    *   **Componentes de Cliente (Client Components)**: Todos los componentes que requieren interactividad (botones que cambian de estado, formularios, el carrito de compras) se marcan con la directiva `'use client'`. Esto le indica a Next.js que envíe el JavaScript necesario al navegador para que funcionen.

*   **Lenguaje:** **TypeScript**. Usamos TypeScript en todo el proyecto para tener un código más seguro, predecible y fácil de mantener gracias al tipado estático.

*   **Estilos y UI:**
    *   **Tailwind CSS**: Para el diseño y los estilos, usamos un enfoque "utility-first". Esto nos permite construir interfaces complejas y personalizadas de manera muy rápida directamente en el HTML/JSX.
    *   **ShadCN UI**: Esta no es una librería de componentes tradicional, sino una colección de "recetas" de componentes reutilizables y accesibles. Los componentes (como `Button`, `Card`, `Dialog`, `Sheet`) se copian directamente a nuestro proyecto en la carpeta `src/components/ui`. Esto nos da control total sobre su código y estilo, que personalizamos a través del archivo de tema global `src/app/globals.css`.

*   **Backend y Base de Datos:** **Firebase**.
    *   **Firebase Authentication**: Gestiona el registro, inicio de sesión y estado de la sesión de los usuarios (con email/contraseña). Usamos la SDK de cliente de Firebase y el hook `useUser` para saber si un usuario está autenticado.
    *   **Firestore (Simulado)**: Aunque no llegamos a implementar Firestore directamente en el código final, la estructura de datos para productos está diseñada en `src/lib/data.ts` simulando cómo se obtendrían los datos de una colección de Firestore. El archivo `docs/backend.json` define el esquema de datos que usaría una base de datos real.

---

### 2. Características Clave y Cómo se Implementaron

#### **Catálogo de Productos y Categorías**
*   **Lógica**: Los productos se obtienen de `src/lib/data.ts`. Esta función simula una llamada asíncrona a una base de datos.
*   **Componentes**:
    *   `src/components/ProductCard.tsx`: Una tarjeta individual para cada producto que muestra la imagen, nombre, categoría y precio. También incluye la lógica para añadir productos al carrito.
    *   `src/app/[locale]/page.tsx` (Página de inicio): Muestra todos los productos.
    *   `src/app/[locale]/category/[id]/page.tsx`: Muestra solo los productos que pertenecen a una categoría específica.

#### **Página de Detalle del Producto**
*   **Lógica**: Se encuentra en `src/app/[locale]/item/[id]/page.tsx`. Utiliza los parámetros dinámicos de la ruta (`id`) para buscar y mostrar la información completa de un solo producto.
*   **Componentes**: Incluye un componente interactivo `src/components/AddToCart.tsx` que permite al usuario seleccionar una cantidad y añadir el producto al carrito.

#### **Carrito de Compras (Shopping Cart)**
*   **Lógica Central**: Se maneja a través de un Contexto de React: `src/context/CartContext.tsx`.
*   **Estado Global**: `CartContext` proporciona un estado global (`cartItems`, `cartCount`, `cartTotal`) y funciones (`addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`) a cualquier componente que lo necesite.
*   **Persistencia**: ¡Muy importante! Para que el carrito no se vacíe al recargar la página, usamos el `localStorage` del navegador. El `CartContext` lee el estado del `localStorage` al iniciarse y lo actualiza cada vez que el carrito cambia.
*   **Componentes**:
    *   `src/app/[locale]/cart/page.tsx`: La página principal del carrito, que muestra todos los artículos, el resumen del pedido y las opciones para finalizar la compra o vaciar el carrito.
    *   `src/components/CartItem.tsx`: Un componente que representa una sola fila de un producto en el carrito, con controles para cambiar la cantidad o eliminarlo.

#### **Internacionalización (i18n)**
*   **Estrategia**: Tras varios intentos fallidos con librerías complejas, implementamos una solución manual y robusta.
*   **Lógica Central**:
    *   `src/middleware.ts`: Intercepta todas las peticiones. Su única función es detectar el idioma del navegador del usuario (o usar 'en' por defecto) y redirigirlo a la ruta con el prefijo de idioma correcto (p. ej., `/` se convierte en `/en`).
    *   `src/context/I18nContext.tsx`: Un proveedor de contexto de React que carga el archivo de traducciones (`.json`) correspondiente al idioma de la ruta.
    *   `src/lib/messages.ts`: Contiene la lógica para cargar los archivos JSON de traducción (`en.json`, `es.json`, `pt.json`).
*   **Uso**: En cualquier componente de cliente, usamos el hook `useI18n()` para obtener la función `t`. Luego, simplemente hacemos `t('Navbar.login')` para obtener el texto "Login" o "Iniciar Sesión" según el idioma.

#### **Autenticación de Usuarios**
*   **Lógica**: Se basa en la SDK de Firebase. Las funciones para iniciar sesión (`initiateEmailSignIn`) y registrarse (`initiateEmailSignUp`) están en `src/firebase/non-blocking-login.tsx`. Son "no bloqueantes", lo que significa que la interfaz sigue siendo responsiva mientras Firebase procesa la petición.
*   **Estado de Usuario**: El hook `useUser` (de `src/firebase/provider.tsx`) nos dice si hay un usuario conectado. Lo usamos en la `Navbar` para decidir si mostrar el botón "Login" o el menú de usuario.
*   **Páginas**: Se crearon páginas dedicadas para `login`, `register` y `forgot-password`, cada una con su formulario y lógica correspondientes.

#### **Diseño Responsivo y Experiencia de Usuario (UX)**
*   **Navbar Adaptable**: Esta fue una de nuestras últimas grandes mejoras.
    *   En escritorio, muestra los enlaces de categorías, el selector de idioma y el botón de sesión.
    *   En móvil, todo se colapsa en un **menú de hamburguesa**. Al pulsarlo, se despliega un panel lateral (`Sheet` de ShadCN) que contiene todos los enlaces y controles de forma ordenada.
*   **Notificaciones**: Usamos "Toasts" (pequeñas notificaciones emergentes) para dar feedback al usuario, como cuando se añade un producto al carrito o hay un error de stock (`src/hooks/use-toast.ts`).
*   **Confirmaciones**: Para acciones destructivas (como eliminar un producto del carrito), usamos diálogos modales (`AlertDialog`) para pedir confirmación al usuario y evitar errores.
