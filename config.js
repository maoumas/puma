/* ====== AJUSTES DE LA TIENDA: puedes cambiar estos valores ====== */
const TIENDA={
  nombre:'LS Creations',
  whatsapp:'17862399943',   // código de país + número, solo cifras
  envio:9.95,               // manejo y envío fijo por pedido, dentro de EE. UU. (dólares)
  envioGratisDesde:60,      // envío gratis en compras de este valor o más. 0 = nunca
  colores:[                 // deja solo los filamentos que tengas: [español, color, inglés]
    ['Morado','#7a5fd0','Purple'],['Azul','#2463c9','Blue'],['Celeste','#69b9e8','Light blue'],['Turquesa','#159a8c','Teal'],['Verde','#2f9e57','Green'],['Amarillo','#f2c928','Yellow'],['Dorado','#c19a06','Gold'],['Naranja','#ee7d2b','Orange'],
    ['Rojo','#cf2f36','Red'],['Rosado','#ef8fb5','Pink'],['Blanco','#f4f4f0','White'],['Gris','#8f939b','Gray'],['Negro','#26262b','Black']],
  // precios en dólares. 0 = "Precio a confirmar". activo:false esconde el modelo de la portada
  productos:{
    pinones:{precio:16,activo:true,maximo:10},
    caja:{precio:18,activo:true,maximo:10},
    llavero:{precio:8,activo:true,maximo:10},
    // placa = solo la litofanía; marco = con marco impreso y base, sin luz; completa = con marco, caja y panel LED. Borra una opción para no ofrecerla
    litofania:{precio:{'4x6':{placa:20,marco:29,completa:55},'5x7':{placa:28,marco:38}},activo:true}
  }
};
