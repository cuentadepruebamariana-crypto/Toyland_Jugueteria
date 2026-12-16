(function () {
  "use strict";

  /** @type {Array<{id:string,categoria:string,nombre:string,precio:number,moneda:string,descripcion:string,imagen:string,stock:number,edad:string}>} */
  var PRODUCTOS_BASE = [
    // Adultos
    { id: "p-a01", categoria: "adultos", nombre: "Album de cartas Pokemon", precio: 299.9, moneda: "S/", descripcion: "Carpeta o album para cartas Pokemon TCG.", imagen: "img/productos/adultos/album.jpg", stock: 4, edad: "Adultos / Coleccionistas" },
    { id: "p-a02", categoria: "adultos", nombre: "Coleccion metalica deportiva para exhibicion", precio: 116.9, moneda: "S/", descripcion: "Set de carritos metalicos para juego y exhibicion en el hogar.", imagen: "img/productos/adultos/autitos.jpg", stock: 3, edad: "Adultos / Coleccionistas" },
    { id: "p-a03", categoria: "adultos", nombre: "Blokees Nightwing Champion Class #3", precio: 159.9, moneda: "S/", descripcion: "Figura de accion articulada de Nightwing (DC Comics), edicion coleccionable.", imagen: "img/productos/adultos/blokees.jpg", stock: 2, edad: "Adultos / Coleccionistas" },
    { id: "p-a04", categoria: "adultos", nombre: "Figura de coleccion Charizard Pokemon", precio: 349.9, moneda: "S/", descripcion: "Estatua decorativa de Charizard con efectos de luz segun referencia del producto.", imagen: "img/productos/adultos/charizard.jpg", stock: 1, edad: "Adultos / Coleccionistas" },
    { id: "p-a05", categoria: "adultos", nombre: "Comic novela: La historia secreta de Sakura", precio: 90.0, moneda: "S/", descripcion: "Novela o comic relacionado con la historia de Sakura.", imagen: "img/productos/adultos/comic.jpg", stock: 5, edad: "Adultos" },
    { id: "p-a06", categoria: "adultos", nombre: "Fulbito de mesa 78x40 cm", precio: 180.9, moneda: "S/", descripcion: "Fulbito de mesa de madera para jugar en familia o con amigos, medidas aproximadas 78x40x21 cm.", imagen: "img/productos/adultos/futbolito.jpg", stock: 6, edad: "Adultos" },
    { id: "p-a07", categoria: "adultos", nombre: "LEGO Speed Champions auto deportivo", precio: 93.31, moneda: "S/", descripcion: "Set LEGO Speed Champions (Ferrari SF90 XX Stradale 77254), ideal para armar y exhibir.", imagen: "img/productos/adultos/lego.jpg", stock: 4, edad: "Adultos" },
    { id: "p-a08", categoria: "adultos", nombre: "Juego de mesa Monopoly clasico", precio: 99.9, moneda: "S/", descripcion: "Monopoly clasico de Hasbro Gaming, estrategia familiar comprando y negociando propiedades.", imagen: "img/productos/adultos/monopoly.jpg", stock: 3, edad: "Adultos" },
    { id: "p-a09", categoria: "adultos", nombre: "Funko Pop! Yoda (Star Wars: The Clone Wars)", precio: 79.9, moneda: "S/", descripcion: "Figura Funko Pop! de Yoda de The Clone Wars para fans y coleccionistas.", imagen: "img/productos/adultos/yoda.jpg", stock: 2, edad: "Adultos / Coleccionistas" },

    // Bebes
    { id: "p-b01", categoria: "bebes", nombre: "Caminador musical", precio: 179.9, moneda: "S/", descripcion: "Caminador musical que ayuda a fortalecer las primeras piernas con sonidos y colores.", imagen: "img/productos/bebes/caminador.jpg", stock: 5, edad: "Bebes" },
    { id: "p-b02", categoria: "bebes", nombre: "Juguete cucaracha interactivo", precio: 39.9, moneda: "S/", descripcion: "Juguete que se mueve para estimular la curiosidad y la coordinacion.", imagen: "img/productos/bebes/cucaracha.jpg", stock: 7, edad: "Bebes" },
    { id: "p-b03", categoria: "bebes", nombre: "Libro interactivo para bebes", precio: 34.9, moneda: "S/", descripcion: "Libro con texturas y colores para estimular la exploracion temprana.", imagen: "img/productos/bebes/libro.jpg", stock: 4, edad: "Bebes" },
    { id: "p-b04", categoria: "bebes", nombre: "Mecedora para bebe", precio: 159.9, moneda: "S/", descripcion: "Mecedora comoda y segura para descanso y juego suave.", imagen: "img/productos/bebes/mecedora.jpg", stock: 2, edad: "Bebes" },
    { id: "p-b05", categoria: "bebes", nombre: "Perrito de juguete", precio: 49.9, moneda: "S/", descripcion: "Peluche suave en forma de perrito para compania y juego.", imagen: "img/productos/bebes/perrito.jpg", stock: 6, edad: "Bebes" },
    { id: "p-b06", categoria: "bebes", nombre: "Andadera musical pinguino (Fisher-Price)", precio: 149.9, moneda: "S/", descripcion: "Andadera musical con actividades para sentarse y primeros pasos.", imagen: "img/productos/bebes/pinguino.jpg", stock: 3, edad: "Bebes" },
    { id: "p-b07", categoria: "bebes", nombre: "Robot interactivo para bebes", precio: 89.9, moneda: "S/", descripcion: "Robot interactivo con luces y sonidos para aprendizaje temprano mediante el juego.", imagen: "img/productos/bebes/robot.jpg", stock: 4, edad: "Bebes" },
    { id: "p-b08", categoria: "bebes", nombre: "Tortuga musical", precio: 69.9, moneda: "S/", descripcion: "Juguete musical con forma de tortuga para estimulo sensorial.", imagen: "img/productos/bebes/tortuga.jpg", stock: 5, edad: "Bebes" },
    { id: "p-b09", categoria: "bebes", nombre: "Xilofono infantil", precio: 44.9, moneda: "S/", descripcion: "Xilofono de colores para explorar sonidos y ritmos de forma divertida.", imagen: "img/productos/bebes/xilofono.jpg", stock: 6, edad: "Bebes" },

    // Ninos
    { id: "p-n01", categoria: "ninos", nombre: "Figura Grogu (Star Wars)", precio: 210.9, moneda: "S/", descripcion: "Figura interactiva de Grogu para fans de Star Wars.", imagen: "img/productos/ninos/babyyoda.jpg", stock: 2, edad: "Ninos" },
    { id: "p-n02", categoria: "ninos", nombre: "Figura basica 22 cm Bingo (Bluey)", precio: 55.9, moneda: "S/", descripcion: "Figura de Bingo de gran tamano, articulada, ideal para aventuras y juego imaginativo.", imagen: "img/productos/ninos/bingo.jpg", stock: 4, edad: "Ninos" },
    { id: "p-n03", categoria: "ninos", nombre: "Figura basica 25 cm Bluey", precio: 55.9, moneda: "S/", descripcion: "Figura de Bluey de gran tamano, articulada para sentarse y posar en juegos.", imagen: "img/productos/ninos/bluey.jpg", stock: 5, edad: "Ninos" },
    { id: "p-n04", categoria: "ninos", nombre: "Carro de juguete", precio: 39.9, moneda: "S/", descripcion: "Carro de juguete resistente para carreras y juego diario.", imagen: "img/productos/ninos/carro.jpg", stock: 6, edad: "Ninos" },
    { id: "p-n05", categoria: "ninos", nombre: "Mascara electronica Doctor Doom (Avengers: Doomsday)", precio: 169.9, moneda: "S/", descripcion: "Mascara electronica con efectos de luz verde al hablar, inspirada en Marvel para juegos de rol.", imagen: "img/productos/ninos/mascara.jpg", stock: 7, edad: "Ninos" },
    { id: "p-n06", categoria: "ninos", nombre: "Patrulla de rescate (juguete)", precio: 49.9, moneda: "S/", descripcion: "Vehiculo de rescate de juguete para misiones y juego creativo.", imagen: "img/productos/ninos/patrulla.jpg", stock: 4, edad: "Ninos" },
    { id: "p-n07", categoria: "ninos", nombre: "Punos de juego La Mole (Marvel Avengers: Doomsday)", precio: 169.9, moneda: "S/", descripcion: "Punos de rol con efectos de sonido al golpear, para ninos a partir de 5 anos.", imagen: "img/productos/ninos/thanos.jpg", stock: 3, edad: "Ninos" },
    { id: "p-n08", categoria: "ninos", nombre: "Lanzador de agua X-Shot Shark Attack", precio: 69.9, moneda: "S/", descripcion: "Pistola de agua de llenado rapido con alcance aproximado de 10 m.", imagen: "img/productos/ninos/tiburon.jpg", stock: 5, edad: "Ninos" },
    { id: "p-n09", categoria: "ninos", nombre: "Disney Pixar Toy Story Pack 3 personajes", precio: 69.9, moneda: "S/", descripcion: "Pack de figuras articuladas Woody, Jessie y Buzz Lightyear para recrear aventuras.", imagen: "img/productos/ninos/toystory.jpg", stock: 4, edad: "Ninos" },

    // Ninas
    { id: "p-g01", categoria: "ninas", nombre: "Muneca Toddler Bostecitos con accesorios", precio: 39.9, moneda: "S/", descripcion: "Muneca Bostecitos con 12 sonidos y accesorios. Aprieta su pecho para escuchar risas y palabras.", imagen: "img/productos/ninas/bostecitos.jpg", stock: 5, edad: "Ninas" },
    { id: "p-g02", categoria: "ninas", nombre: "Refrigeradora con luz Mini Brands", precio: 129.9, moneda: "S/", descripcion: "Set Llena la nevera de Mini Brands con mininevera, imanes y miniaturas exclusivas.", imagen: "img/productos/ninas/brands.jpg", stock: 4, edad: "Ninas" },
    { id: "p-g03", categoria: "ninas", nombre: "Set maquillaje infantil Hello Kitty (Gelatti)", precio: 34.9, moneda: "S/", descripcion: "Juego de maquillaje infantil de simulacion para jugar de forma divertida y segura.", imagen: "img/productos/ninas/kitty.jpg", stock: 6, edad: "Ninas" },
    { id: "p-g04", categoria: "ninas", nombre: "Muneca Distroller Ksimerito Chivatita", precio: 289.9, moneda: "S/", descripcion: "Muneca Ksimerito Chivatita con diseno colorido para imaginar y crear historias de compania.", imagen: "img/productos/ninas/ksimerito.jpg", stock: 3, edad: "Ninas" },
    { id: "p-g05", categoria: "ninas", nombre: "Muneca LOL Surprise Princess (capsula)", precio: 79.9, moneda: "S/", descripcion: "Capsula sorpresa LOL Surprise Princess con tematica de princesas para descubrir y coleccionar.", imagen: "img/productos/ninas/lol.jpg", stock: 5, edad: "Ninas" },
    { id: "p-g06", categoria: "ninas", nombre: "Barbie Dream Land House", precio: 599.9, moneda: "S/", descripcion: "Set de juego Barbie Dream Land con resbaladilla y accesorios (munecas no incluidas).", imagen: "img/productos/ninas/mansion.jpg", stock: 2, edad: "Ninas" },
    { id: "p-g07", categoria: "ninas", nombre: "Monster High Looks Monstruosos Sorpresa", precio: 199.9, moneda: "S/", descripcion: "Muneca Monster High con estilo sorpresa, ropa y accesorios para ninas a partir de 4 anos.", imagen: "img/productos/ninas/monster-high.jpg", stock: 3, edad: "Ninas" },
    { id: "p-g08", categoria: "ninas", nombre: "Muneca Disney Minnie Mouse (46 cm)", precio: 127.9, moneda: "S/", descripcion: "Muneca articulada Disney Minnie Mouse con ropa y accesorios inspirados en el personaje.", imagen: "img/productos/ninas/muneca.jpg", stock: 6, edad: "Ninas" },
    { id: "p-g09", categoria: "ninas", nombre: "Kit slime Gui Gui K-Pop Demon Hunters", precio: 59.9, moneda: "S/", descripcion: "Set de slime para crear y personalizar con toppins y monedas, ideal para tardes de juego.", imagen: "img/productos/ninas/slime.jpg", stock: 8, edad: "Ninas" }
  ];

  function shuffleArray(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  window.PRODUCTOS = shuffleArray(PRODUCTOS_BASE);

  window.getProductoById = function (id) {
    for (var i = 0; i < window.PRODUCTOS.length; i++) {
      if (window.PRODUCTOS[i].id === id) return window.PRODUCTOS[i];
    }
    for (var k = 0; k < PRODUCTOS_BASE.length; k++) {
      if (PRODUCTOS_BASE[k].id === id) return PRODUCTOS_BASE[k];
    }
    return null;
  };
})();