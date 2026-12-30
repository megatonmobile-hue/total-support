"""Puntos del mapa de cobertura (home y cobertura.html). Se compilan a assets/js/mapa-datos.js y al listado por provincia.

Origen: el mapa de Google de la web anterior (totalsupport.com.ar/Cobertura), leído el 30/12/2026: 111 puntos + 3 "Próximamente".
Corregido respecto de la web anterior:
- Ubicación: San Francisco (estaba 48 km al oeste, en La Francia), Adolfo Alsina (estaba en La Pampa; cabecera: Carhué) y
  San Cayetano (estaba encima de Salliqueló). Se usan las coordenadas de la ciudad cabecera.
- Nombres: Villa Carlos Paz, Balcarce, Salliqueló, Cipolletti, Exaltación de la Cruz, Adolfo Gonzales Chaves y tildes.
- "Moreno" está ubicado en General Rodríguez: es el departamento judicial Moreno - General Rodríguez.
Para sumar un tribunal: agregar (nombre, latitud, longitud) en su provincia y recompilar.
"""

PUNTOS = {
 'Buenos Aires': [
  ('9 de Julio', -35.44464, -60.88551),
  ('Adolfo Alsina', -37.1795, -62.76),
  ('Adolfo Gonzales Chaves', -38.03683, -60.09302),
  ('Alberti', -35.03234, -60.28046),
  ('Avellaneda', -34.66989, -58.35204),
  ('Ayacucho', -37.15309, -58.49356),
  ('Azul', -36.78179, -59.868),
  ('Bahía Blanca', -38.71826, -62.26911),
  ('Balcarce', -37.84437, -58.25875),
  ('Benito Juárez', -37.67287, -59.80702),
  ('Bolívar', -36.23152, -61.11226),
  ('Bragado', -35.11451, -60.49329),
  ('Brandsen', -35.17161, -58.23919),
  ('Cañuelas', -35.05547, -58.76349),
  ('Carlos Casares', -35.62154, -61.36878),
  ('Chivilcoy', -34.8945, -60.02264),
  ('Colón', -33.89448, -61.10151),
  ('Daireaux', -36.59799, -61.75231),
  ('Dolores', -36.31018, -57.67831),
  ('Ensenada', -34.85989, -57.91096),
  ('Escobar', -34.35226, -58.80091),
  ('Exaltación de la Cruz', -34.29076, -59.10641),
  ('General Alvarado', -38.27053, -57.84214),
  ('General Alvear', -36.02168, -60.01627),
  ('General La Madrid', -37.25004, -61.26263),
  ('General Villegas', -35.0325, -63.02277),
  ('Guaminí', -37.01147, -62.42263),
  ('Hipólito Yrigoyen', -36.29878, -61.72157),
  ('La Matanza', -34.67333, -58.56078),
  ('La Plata', -34.91931, -57.95788),
  ('Lanús', -34.70648, -58.3925),
  ('Lobería', -38.16221, -58.787),
  ('Lomas de Zamora', -34.74468, -58.40341),
  ('Luján', -34.56606, -59.11337),
  ('Mar del Plata', -38.00611, -57.54952),
  ('Marcos Paz', -34.78051, -58.83699),
  ('Mercedes', -34.65048, -59.43289),
  ('Miramar', -38.27228, -57.83796),
  ('Moreno · General Rodríguez', -34.60188, -58.95292),
  ('Morón', -34.65003, -58.62777),
  ('Navarro', -35.00485, -59.27941),
  ('Necochea', -38.58029, -58.73041),
  ('Olavarría', -36.88559, -60.31203),
  ('Pehuajó', -35.80973, -61.90099),
  ('Pergamino', -33.88946, -60.58148),
  ('Pilar', -34.45736, -58.91306),
  ('Quilmes', -34.71921, -58.25974),
  ('Rauch', -36.7759, -59.09135),
  ('Rivadavia', -35.48803, -62.97705),
  ('Saavedra · Pigüé', -37.60111, -62.40787),
  ('Saladillo', -35.63775, -59.77574),
  ('Salliqueló', -36.74956, -62.96048),
  ('San Cayetano', -38.3468, -59.6094),
  ('San Isidro', -34.46446, -58.62043),
  ('San Martín', -34.5832, -58.54139),
  ('San Nicolás de los Arroyos', -33.32962, -60.21653),
  ('San Vicente', -35.02334, -58.42213),
  ('Tandil', -37.31858, -59.13429),
  ('Tapalqué', -36.35445, -60.02894),
  ('Trenque Lauquen', -35.97222, -62.73343),
  ('Tres Arroyos', -38.37939, -60.26815),
  ('Tres Lomas', -36.45732, -62.86169),
  ('Vicente López', -34.50849, -58.49186),
  ('Villarino', -38.82851, -62.69723),
  ('Zárate · Campana', -34.16001, -58.96862),
 ],
 'Catamarca': [
  ('San Fernando del Valle de Catamarca', -28.47206, -65.77922),
 ],
 'Ciudad de Buenos Aires': [
  ('Ciudad de Buenos Aires', -34.60196, -58.38624),
 ],
 'Córdoba': [
  ('Alta Gracia', -31.65689, -64.43681),
  ('Arroyito', -31.42356, -63.06043),
  ('Bell Ville', -32.63108, -62.69113),
  ('Córdoba', -31.41628, -64.19401),
  ('Cosquín', -31.24004, -64.46178),
  ('Cruz del Eje', -30.72781, -64.81038),
  ('Deán Funes', -30.42501, -64.35222),
  ('Jesús María', -30.98162, -64.0916),
  ('La Carlota', -33.41734, -63.29402),
  ('Laboulaye', -34.12406, -63.38871),
  ('Las Varillas', -31.86951, -62.72703),
  ('Marcos Juárez', -32.69656, -62.114),
  ('Morteros', -30.71161, -62.01033),
  ('Río Cuarto', -33.12385, -64.33504),
  ('Río Segundo', -31.65395, -63.90279),
  ('Río Tercero', -32.17224, -64.13458),
  ('San Francisco', -31.428, -62.0827),
  ('Villa Carlos Paz', -31.42329, -64.50353),
  ('Villa Dolores', -31.94921, -65.19049),
  ('Villa María', -32.40813, -63.24649),
 ],
 'Corrientes': [
  ('Corrientes', -27.46525, -58.83857),
 ],
 'Jujuy': [
  ('San Salvador de Jujuy', -24.18759, -65.2973),
 ],
 'La Pampa': [
  ('General Acha', -37.378, -64.60228),
  ('General Pico', -35.65455, -63.76263),
  ('Santa Rosa', -36.62598, -64.30755),
 ],
 'La Rioja': [
  ('La Rioja', -29.41255, -66.85511),
 ],
 'Mendoza': [
  ('Mendoza', -32.89773, -68.8444),
 ],
 'Neuquén': [
  ('Neuquén', -38.94175, -68.05185),
 ],
 'Río Negro': [
  ('Cipolletti', -38.93816, -67.99639),
 ],
 'Salta': [
  ('Salta', -24.73866, -65.41251),
 ],
 'San Juan': [
  ('San Juan', -31.53315, -68.52069),
 ],
 'San Luis': [
  ('San Luis', -33.30748, -66.33473),
  ('Villa Mercedes', -33.69357, -65.46593),
 ],
 'Santa Fe': [
  ('Ceres', -29.88172, -61.94606),
  ('Rafaela', -31.2511, -61.49371),
  ('Rosario', -32.95513, -60.66456),
  ('San Lorenzo', -32.75045, -60.73496),
  ('San Vicente', -31.69904, -61.57556),
  ('Santa Fe', -31.64567, -60.72272),
  ('Sunchales', -30.94144, -61.564),
  ('Tostado', -29.23165, -61.7769),
 ],
 'Santiago del Estero': [
  ('Añatuya', -28.46797, -62.84007),
  ('Santiago del Estero', -27.78147, -64.26516),
 ],
 'Tucumán': [
  ('San Miguel de Tucumán', -26.82766, -65.20774),
 ],
}

PROXIMAMENTE = {
 'Chaco': [
  ('Resistencia', -27.44693, -58.98019),
 ],
 'Entre Ríos': [
  ('Paraná', -31.74127, -60.5117),
 ],
 'Misiones': [
  ('Posadas', -27.36536, -55.90789),
 ],
}

# zona -> provincias (los botones de filtro del mapa)
ZONAS = [('ba', 'Buenos Aires', ['Buenos Aires', 'Ciudad de Buenos Aires']), ('centro', 'Centro', ['Córdoba', 'Santa Fe', 'Entre Ríos']),
         ('noa', 'NOA', ['Jujuy', 'Salta', 'Tucumán', 'Catamarca', 'La Rioja', 'Santiago del Estero']), ('nea', 'NEA', ['Corrientes', 'Chaco', 'Misiones']),
         ('cuyo', 'Cuyo', ['Mendoza', 'San Juan', 'San Luis']), ('pat', 'Norte Patagónico', ['La Pampa', 'Neuquén', 'Río Negro'])]
