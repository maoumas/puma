/* ====== AJUSTES DE LA TIENDA: puedes cambiar estos valores ====== */
const TIENDA={
  nombre:'LS Creations',
  whatsapp:'',   // tu número con código de país, solo cifras. Ej.: '13055551234'. Mientras esté vacío, el cliente debe elegir el chat
  colores:[      // deja solo los filamentos que tengas
    ['Morado','#7a5fd0'],['Azul','#2463c9'],['Celeste','#69b9e8'],['Turquesa','#159a8c'],['Verde','#2f9e57'],['Amarillo','#f2c928'],['Dorado','#c19a06'],['Naranja','#ee7d2b'],
    ['Rojo','#cf2f36'],['Rosado','#ef8fb5'],['Blanco','#f4f4f0'],['Gris','#8f939b'],['Negro','#26262b']],
  // precio: escribe por ejemplo '$15'. Vacío = 'Precio a confirmar'. activo:false esconde el modelo
  productos:{
    pinones:{precio:'',activo:true,maximo:10},
    caja:{precio:'',activo:true,maximo:10},
    llavero:{precio:'',activo:true,maximo:10},
    litofania:{precio:'',activo:true}
  }
};
