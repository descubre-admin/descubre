insert into public.amenities (
  name,
  slug,
  icon_name,
  category,
  display_order
)
values
  ('WiFi', 'wifi', 'Wifi', 'Conectividad', 10),
  ('Aire acondicionado', 'aire-acondicionado', 'Snowflake', 'Climatización', 20),
  ('Calefacción', 'calefaccion', 'Flame', 'Climatización', 30),
  ('Parrilla', 'parrilla', 'CookingPot', 'Exterior', 40),
  ('Pileta', 'pileta', 'Waves', 'Exterior', 50),
  ('Cochera', 'cochera', 'Car', 'Estacionamiento', 60),
  ('Acepta mascotas', 'acepta-mascotas', 'PawPrint', 'Políticas', 70),
  ('Ropa blanca', 'ropa-blanca', 'BedDouble', 'Servicios', 80),
  ('Smart TV', 'smart-tv', 'Tv', 'Entretenimiento', 90),
  ('Microondas', 'microondas', 'Microwave', 'Cocina', 100),
  ('Horno', 'horno', 'CookingPot', 'Cocina', 110),
  ('Heladera', 'heladera', 'Refrigerator', 'Cocina', 120),
  ('Cocina equipada', 'cocina-equipada', 'Utensils', 'Cocina', 130),
  ('Lavarropas', 'lavarropas', 'WashingMachine', 'Servicios', 140),
  ('Patio', 'patio', 'Trees', 'Exterior', 150),
  ('Jardín', 'jardin', 'Flower2', 'Exterior', 160),
  ('Quincho', 'quincho', 'House', 'Exterior', 170),
  ('Vista al mar', 'vista-al-mar', 'Waves', 'Ubicación', 180)
on conflict (slug) do nothing;