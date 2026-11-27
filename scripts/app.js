const SESSION_KEY = "cintiaSesionActiva";
const USER_KEY = "cintiaUsuario";
const CART_KEY = "cintiaCarrito";
const STORE_PATH = "pages/categoria3.html";
const LOGIN_PATH = "pages/login.html";

/* ============================================================
   Funciones del carrito
   ============================================================ */

function obtenerCarrito() {
    const datos = localStorage.getItem(CART_KEY);
    if (datos) {
        return JSON.parse(datos);
    } else {
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(CART_KEY, JSON.stringify(carrito));
}

function agregarAlCarrito(producto, cantidad) {
    const carrito = obtenerCarrito();
    
    // Buscar si el producto ya existe en el carrito
    let productoExistente = null;
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].id === producto.id) {
            productoExistente = carrito[i];
            break;
        }
    }
    
    if (productoExistente) {
        // Si existe, actualizar cantidad
        productoExistente.cantidad = productoExistente.cantidad + cantidad;
    } else {
        // Si no existe, agregar nuevo item
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            imagenAlt: producto.imagenAlt,
            cantidad: cantidad
        });
    }
    
    guardarCarrito(carrito);
    actualizarBadgeCarrito();
}

function eliminarDelCarrito(productoId) {
    const carrito = obtenerCarrito();
    const carritoFiltrado = [];
    
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].id !== productoId) {
            carritoFiltrado.push(carrito[i]);
        }
    }
    
    guardarCarrito(carritoFiltrado);
    actualizarBadgeCarrito();
}

function calcularTotalCarrito() {
    const carrito = obtenerCarrito();
    let total = 0;
    
    for (let i = 0; i < carrito.length; i++) {
        total = total + (carrito[i].precio * carrito[i].cantidad);
    }
    
    return total;
}

function calcularCantidadCarrito() {
    const carrito = obtenerCarrito();
    let cantidad = 0;
    
    for (let i = 0; i < carrito.length; i++) {
        cantidad = cantidad + carrito[i].cantidad;
    }
    
    return cantidad;
}

function actualizarBadgeCarrito() {
    const badge = document.querySelector("[data-carrito-badge]");
    if (badge) {
        const cantidad = calcularCantidadCarrito();
        badge.textContent = cantidad;
        if (cantidad === 0) {
            badge.style.display = "none";
        } else {
            badge.style.display = "flex";
        }
    }
}

function formatearPrecio(precio) {
    return "$" + precio.toLocaleString("es-AR");
}

/* ============================================================
   Navegación
   ============================================================ */

function crearNavegacion(nav) {
    const rutaBase = nav.dataset.rutaBase;

    PAGINAS_SITIO
        .filter(function (pagina) {
            return pagina.mostrarEnNav;
        })
        .forEach(function (pagina) {
            const enlace = document.createElement("a");
            enlace.href = rutaBase + pagina.ruta;
            
            /* Si es el carrito, agregar badge */
            if (pagina.titulo === "Carrito") {
                enlace.className = "carrito-enlace";
                enlace.textContent = pagina.titulo;
                const badge = document.createElement("span");
                badge.className = "carrito-badge";
                badge.setAttribute("data-carrito-badge", "");
                enlace.appendChild(badge);
            } else {
                enlace.textContent = pagina.titulo;
            }
            
            nav.appendChild(enlace);
        });

    if (sessionStorage.getItem(SESSION_KEY) === "true") {
        const botonLogout = document.createElement("button");
        botonLogout.type = "button";
        botonLogout.className = "nav-logout";
        botonLogout.textContent = "Cerrar sesión";
        botonLogout.addEventListener("click", function () {
            sessionStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(USER_KEY);
            window.location.assign(rutaBase + LOGIN_PATH);
        });
        nav.appendChild(botonLogout);
    }
}

/* ============================================================
   Tarjetas de productos
   ============================================================ */

function crearTarjetaProducto(producto) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "product-card";

    const imagen = document.createElement("img");
    imagen.src = producto.imagen;
    imagen.alt = producto.imagenAlt;

    const info = document.createElement("div");
    info.className = "product-info";

    const titulo = document.createElement("h3");
    titulo.textContent = producto.nombre;

    const descripcion = document.createElement("p");
    descripcion.className = "product-description";
    descripcion.textContent = producto.descripcion;

    const precio = document.createElement("p");
    precio.className = "product-price";
    precio.textContent = formatearPrecio(producto.precio);

    const controlCantidad = document.createElement("div");
    controlCantidad.className = "quantity-control";

    let cantidad = 1;
    const cantidadOutput = document.createElement("output");
    cantidadOutput.className = "quantity-value";
    cantidadOutput.textContent = cantidad;

    const botonDisminuir = document.createElement("button");
    botonDisminuir.type = "button";
    botonDisminuir.textContent = "-";
    botonDisminuir.disabled = true;
    botonDisminuir.addEventListener("click", function () {
        if (cantidad > 1) {
            cantidad = cantidad - 1;
            cantidadOutput.textContent = cantidad;
            botonDisminuir.disabled = cantidad === 1;
        }
    });

    const botonAumentar = document.createElement("button");
    botonAumentar.type = "button";
    botonAumentar.textContent = "+";
    botonAumentar.addEventListener("click", function () {
        cantidad = cantidad + 1;
        cantidadOutput.textContent = cantidad;
        botonDisminuir.disabled = false;
    });

    const botonAgregar = document.createElement("button");
    botonAgregar.type = "button";
    botonAgregar.className = "btn btn-primary btn-add-cart";
    botonAgregar.textContent = "Agregar al carrito";
    botonAgregar.addEventListener("click", function () {
        agregarAlCarrito(producto, cantidad);
        
        // Feedback visual
        botonAgregar.textContent = "¡Agregado!";
        botonAgregar.disabled = true;
        
        setTimeout(function () {
            botonAgregar.textContent = "Agregar al carrito";
            botonAgregar.disabled = false;
        }, 1500);
    });

    controlCantidad.appendChild(botonDisminuir);
    controlCantidad.appendChild(cantidadOutput);
    controlCantidad.appendChild(botonAumentar);
    
    info.appendChild(titulo);
    info.appendChild(descripcion);
    info.appendChild(precio);
    info.appendChild(controlCantidad);
    info.appendChild(botonAgregar);
    
    tarjeta.appendChild(imagen);
    tarjeta.appendChild(info);
    
    return tarjeta;
}

/* ============================================================
   Inicialización de navegación
   ============================================================ */

document.querySelectorAll("[data-nav-sitio]").forEach(function (nav) {
    crearNavegacion(nav);
});

/* Actualizar badge del carrito al cargar la página */
actualizarBadgeCarrito();

/* ============================================================
   Carga de productos desde JSON
   ============================================================ */

function cargarProductos(rutaBase, categoria) {
    return fetch(rutaBase + "data/productos.json")
        .then(function (respuesta) {
            if (!respuesta.ok) {
                throw new Error("Error al cargar productos: " + respuesta.status);
            }
            return respuesta.json();
        })
        .then(function (datos) {
            if (categoria && datos[categoria]) {
                return datos[categoria];
            }
            return datos;
        })
        .catch(function (error) {
            console.log("Error:", error);
            return [];
        });
}

function renderizarProductos(contenedor, productos) {
    contenedor.innerHTML = "";
    productos.forEach(function (producto) {
        contenedor.appendChild(crearTarjetaProducto(producto));
    });
}

// Cargar productos en la grilla si existe
const grillaProductos = document.querySelector("[data-grilla-productos]");
if (grillaProductos) {
    const rutaBase = grillaProductos.dataset.rutaBase || "./";
    const categoria = grillaProductos.dataset.categoria || null;
    
    cargarProductos(rutaBase, categoria)
        .then(function (productos) {
            renderizarProductos(grillaProductos, productos);
        });
}

/* ============================================================
   Productos destacados en el home
   ============================================================ */

const seccionDestacados = document.querySelector("[data-productos-destacados]");
if (seccionDestacados && sessionStorage.getItem(SESSION_KEY) === "true") {
    const rutaBase = seccionDestacados.dataset.rutaBase || "./";
    
    // Mostrar la sección
    seccionDestacados.style.display = "block";
    
    // Cargar todos los productos
    cargarProductos(rutaBase, null)
        .then(function (datos) {
            const grillaEventos = document.querySelector("[data-destacados-eventos]");
            const grillaServicios = document.querySelector("[data-destacados-servicios]");
            const grillaTienda = document.querySelector("[data-destacados-tienda]");
            
            if (grillaEventos && datos.eventos) {
                renderizarProductos(grillaEventos, datos.eventos.slice(0, 2));
            }
            if (grillaServicios && datos.servicios) {
                renderizarProductos(grillaServicios, datos.servicios.slice(0, 2));
            }
            if (grillaTienda && datos.tienda) {
                renderizarProductos(grillaTienda, datos.tienda.slice(0, 3));
            }
        });
}

/* ============================================================
   Formulario de login
   ============================================================ */

const formularioLogin = document.querySelector("[data-formulario-login]");
if (formularioLogin) {
    formularioLogin.addEventListener("submit", function (evento) {
        evento.preventDefault();
        
        const email = document.getElementById("email").value;
        
        const usuario = {
            email: email
        };
        sessionStorage.setItem(SESSION_KEY, "true");
        sessionStorage.setItem(USER_KEY, JSON.stringify(usuario));
        
        window.location.assign(formularioLogin.dataset.rutaBase + STORE_PATH);
    });
}

/* ============================================================
   Formulario de registro
   ============================================================ */

const formularioRegistro = document.querySelector("[data-formulario-registro]");
if (formularioRegistro) {
    formularioRegistro.addEventListener("submit", function (evento) {
        evento.preventDefault();
        
        const nombre = document.getElementById("nombre").value;
        const apellido = document.getElementById("apellido").value;
        const email = document.getElementById("email").value;
        
        const usuario = {
            nombre: nombre,
            apellido: apellido,
            email: email
        };
        sessionStorage.setItem(SESSION_KEY, "true");
        sessionStorage.setItem(USER_KEY, JSON.stringify(usuario));
        
        window.location.assign(formularioRegistro.dataset.rutaBase + STORE_PATH);
    });
}

/* ============================================================
   Página del carrito
   ============================================================ */

function crearItemCarrito(item) {
    const fila = document.createElement("div");
    fila.className = "carrito-item";
    
    const imagen = document.createElement("img");
    imagen.src = item.imagen;
    imagen.alt = item.imagenAlt;
    imagen.className = "carrito-item-imagen";
    
    const info = document.createElement("div");
    info.className = "carrito-item-info";
    
    const titulo = document.createElement("h3");
    titulo.textContent = item.nombre;
    
    const precio = document.createElement("p");
    precio.className = "carrito-item-precio";
    precio.textContent = formatearPrecio(item.precio);
    
    const cantidad = document.createElement("p");
    cantidad.className = "carrito-item-cantidad";
    cantidad.textContent = "Cantidad: " + item.cantidad;
    
    const subtotal = document.createElement("p");
    subtotal.className = "carrito-item-subtotal";
    subtotal.textContent = "Subtotal: " + formatearPrecio(item.precio * item.cantidad);
    
    const botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "btn btn-eliminar";
    botonEliminar.textContent = "Eliminar";
    botonEliminar.addEventListener("click", function () {
        eliminarDelCarrito(item.id);
        renderizarCarrito();
    });
    
    info.appendChild(titulo);
    info.appendChild(precio);
    info.appendChild(cantidad);
    info.appendChild(subtotal);
    info.appendChild(botonEliminar);
    
    fila.appendChild(imagen);
    fila.appendChild(info);
    
    return fila;
}

function renderizarCarrito() {
    const contenedor = document.querySelector("[data-carrito-items]");
    const totalElemento = document.querySelector("[data-carrito-total]");
    const mensajeVacio = document.querySelector("[data-carrito-vacio]");
    const contenidoCarrito = document.querySelector("[data-carrito-contenido]");
    
    if (contenedor) {
        const carrito = obtenerCarrito();
        
        // Limpiar contenedor
        contenedor.innerHTML = "";
        
        if (carrito.length === 0) {
            // Mostrar mensaje de carrito vacío
            if (mensajeVacio) {
                mensajeVacio.style.display = "block";
            }
            if (contenidoCarrito) {
                contenidoCarrito.style.display = "none";
            }
        } else {
            // Ocultar mensaje vacío y mostrar contenido
            if (mensajeVacio) {
                mensajeVacio.style.display = "none";
            }
            if (contenidoCarrito) {
                contenidoCarrito.style.display = "block";
            }
            
            // Renderizar items
            carrito.forEach(function (item) {
                contenedor.appendChild(crearItemCarrito(item));
            });
            
            // Actualizar total
            if (totalElemento) {
                totalElemento.textContent = formatearPrecio(calcularTotalCarrito());
            }
        }
    }
}

// Inicializar carrito si estamos en la página del carrito
const contenedorCarrito = document.querySelector("[data-carrito-items]");
if (contenedorCarrito) {
    renderizarCarrito();
}

// Botón vaciar carrito
const botonVaciar = document.querySelector("[data-vaciar-carrito]");
if (botonVaciar) {
    botonVaciar.addEventListener("click", function () {
        localStorage.removeItem(CART_KEY);
        renderizarCarrito();
        actualizarBadgeCarrito();
    });
}
