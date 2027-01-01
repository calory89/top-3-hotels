# slug: (EN, ES, cc, kind, [(lat,lng),...], parent)   kind: R resort, C city, J japan
P={}
def a(k,cc,parent,rows):
    for slug,en,es,pts in rows: P[slug]=(en,es,cc,k,pts,parent)
a('R','es','spain',[
('tenerife','Tenerife','Tenerife',[(28.09,-16.73),(28.41,-16.54),(28.02,-16.62)]),
('gran-canaria','Gran Canaria','Gran Canaria',[(27.77,-15.58),(27.82,-15.76),(28.13,-15.43)]),
('lanzarote','Lanzarote','Lanzarote',[(28.92,-13.66),(28.87,-13.83),(29.0,-13.49)]),
('fuerteventura','Fuerteventura','Fuerteventura',[(28.73,-13.87),(28.40,-13.86),(28.06,-14.33),(28.16,-14.23)]),
('mallorca','Mallorca','Mallorca',[(39.57,2.65),(39.85,3.12),(39.60,3.38),(39.37,3.23),(39.51,2.52),(39.47,2.75)]),
('menorca','Menorca','Menorca',[(39.89,4.26),(40.0,3.84),(39.93,3.95)]),
('ibiza','Ibiza','Ibiza',[(38.91,1.43),(38.97,1.30),(38.98,1.53)]),
('benidorm','Benidorm','Benidorm',[(38.54,-0.13)]),('salou','Salou','Salou',[(41.08,1.14)]),
('roquetas-de-mar','Roquetas de Mar','Roquetas de Mar',[(36.76,-2.61)]),
('almeria','Almería coast','Almería',[(36.76,-2.61),(36.84,-2.46),(37.14,-1.85)]),
('huelva','Huelva coast','Huelva',[(37.20,-7.23),(37.0,-6.55),(37.19,-7.37)]),
('cadiz','Cádiz coast','Cádiz',[(36.53,-6.29),(36.37,-6.17),(36.62,-6.36)]),
('marbella','Marbella','Marbella',[(36.51,-4.89),(36.43,-5.14)]),
('costa-del-sol','Costa del Sol','Costa del Sol',[(36.62,-4.50),(36.54,-4.62),(36.51,-4.89),(36.43,-5.14)]),
('peniscola','Peñíscola','Peñíscola',[(40.36,0.40)]),('gandia','Gandia','Gandía',[(38.99,-0.16)]),
('costa-brava','Costa Brava','Costa Brava',[(41.70,2.85),(41.82,3.07),(42.26,3.18)]),
('murcia','Murcia coast','Murcia',[(37.64,-0.72),(37.80,-0.80)]),
])
a('R','pt','portugal',[('algarve','Algarve','Algarve',[(37.09,-8.25),(37.12,-8.53),(37.08,-8.10),(37.10,-8.67)]),('madeira','Madeira','Madeira',[(32.65,-16.92)])])
a('R','gr','greece',[
('crete','Crete','Creta',[(35.34,25.14),(35.31,25.40),(35.51,24.02),(35.37,24.48),(35.19,25.72)]),
('rhodes','Rhodes','Rodas',[(36.44,28.22),(36.30,28.18),(36.09,28.08),(35.97,27.77)]),
('kos','Kos','Cos',[(36.89,27.29),(36.85,27.14),(36.74,26.97)]),
('corfu','Corfu','Corfú',[(39.62,19.92),(39.78,19.90),(39.44,19.93)]),
('zante','Zante','Zante',[(37.73,20.89),(37.84,20.86)]),
('santorini','Santorini','Santorini',[(36.42,25.43)]),('mykonos','Mykonos','Miconos',[(37.45,25.33)]),
('halkidiki','Halkidiki','Calcídica',[(40.02,23.52),(40.08,23.98),(40.24,23.28)])])
a('R','cy','cyprus',[('paphos','Paphos','Pafos',[(34.77,32.42),(35.03,32.43)]),('ayia-napa','Ayia Napa','Ayia Napa',[(34.99,34.0),(35.01,34.05)]),('limassol','Limassol','Limasol',[(34.69,33.06)])])
a('R','tr','turkey',[('antalya','Antalya','Antalya',[(36.89,30.70),(36.60,30.55)]),('belek','Belek','Belek',[(36.86,31.05)]),('side','Side','Side',[(36.77,31.39),(36.79,31.44)]),('alanya','Alanya','Alanya',[(36.55,32.0),(36.63,31.77)]),('bodrum','Bodrum','Bodrum',[(37.03,27.43),(37.10,27.29)]),('marmaris','Marmaris','Marmaris',[(36.85,28.27),(36.78,28.23)]),('fethiye','Fethiye and Ölüdeniz','Fethiye y Ölüdeniz',[(36.62,29.12),(36.55,29.12)])])
a('R','eg','egypt',[('hurghada','Hurghada','Hurgada',[(27.22,33.83),(27.0,33.89)]),('sharm-el-sheikh','Sharm El Sheikh','Sharm el Sheij',[(27.92,34.33),(28.03,34.43)]),('marsa-alam','Marsa Alam','Marsa Alam',[(25.07,34.88),(25.55,34.63)])])
a('R','tn','tunisia',[('hammamet','Hammamet','Hammamet',[(36.38,10.55)]),('sousse','Sousse','Susa',[(35.87,10.60)]),('djerba','Djerba','Yerba',[(33.84,10.98)])])
a('R','ma','morocco',[('agadir','Agadir','Agadir',[(30.40,-9.60)]),('marrakech','Marrakech','Marrakech',[(31.63,-8.0)])])
a('R','mx','mexico',[('cancun','Cancún','Cancún',[(21.13,-86.76)]),('playa-del-carmen','Playa del Carmen and Riviera Maya','Playa del Carmen y Riviera Maya',[(20.63,-87.08),(20.49,-87.24),(20.84,-86.88)]),('tulum','Tulum','Tulum',[(20.19,-87.45)]),('los-cabos','Los Cabos','Los Cabos',[(22.90,-109.90),(23.06,-109.70)]),('puerto-vallarta','Puerto Vallarta','Puerto Vallarta',[(20.64,-105.23)])])
a('R','do',None,[('punta-cana','Punta Cana','Punta Cana',[(18.68,-68.42),(18.56,-68.37)])])
a('R','jm',None,[('montego-bay','Montego Bay','Montego Bay',[(18.49,-77.91)])])
a('R','th','thailand',[('phuket','Phuket','Phuket',[(7.89,98.30),(8.0,98.30),(7.81,98.32)]),('koh-samui','Koh Samui','Koh Samui',[(9.53,100.05)]),('krabi','Krabi','Krabi',[(8.04,98.82)]),('khao-lak','Khao Lak','Khao Lak',[(8.68,98.25)]),('pattaya','Pattaya','Pattaya',[(12.92,100.87)]),('hua-hin','Hua Hin','Hua Hin',[(12.57,99.95)])])
a('R','id',None,[('bali','Bali','Bali',[(-8.69,115.17),(-8.51,115.26),(-8.80,115.22),(-8.65,115.13)])])
a('R','ae',None,[('dubai','Dubai','Dubái',[(25.20,55.27),(25.09,55.15),(25.11,55.20)])])
a('R','mt',None,[('malta','Malta','Malta',[(35.91,14.49),(35.95,14.38)])])
a('R','bg',None,[('sunny-beach','Sunny Beach','Sunny Beach',[(42.69,27.71)])])
a('R','us',None,[('las-vegas','Las Vegas','Las Vegas',[(36.115,-115.17)]),('orlando','Orlando','Orlando',[(28.45,-81.47),(28.35,-81.55)]),('miami','Miami','Miami',[(25.79,-80.14)])])
a('J','jp','japan',[
('tokyo','Tokyo','Tokio',[(35.68,139.76),(35.69,139.70)]),('kyoto','Kyoto','Kioto',[(35.0,135.76)]),('osaka','Osaka','Osaka',[(34.69,135.50)]),
('hakone','Hakone','Hakone',[(35.24,139.05)]),('mount-fuji','Mount Fuji (Kawaguchiko)','Monte Fuji (Kawaguchiko)',[(35.50,138.76)]),
('beppu','Beppu','Beppu',[(33.28,131.49)]),('yufuin','Yufuin','Yufuin',[(33.26,131.37)]),('sapporo','Sapporo','Sapporo',[(43.06,141.35),(42.97,141.17)]),('fukuoka','Fukuoka','Fukuoka',[(33.59,130.40)]),
('kinosaki','Kinosaki Onsen','Kinosaki Onsen',[(35.63,134.81)]),('kusatsu','Kusatsu Onsen','Kusatsu Onsen',[(36.62,138.60)]),('atami','Atami and Izu','Atami e Izu',[(35.10,139.07),(34.97,139.10)]),
('nikko','Nikko','Nikko',[(36.75,139.60),(36.83,139.72)]),('arima','Arima Onsen and Kobe','Arima Onsen y Kobe',[(34.80,135.25),(34.69,135.19)]),('noboribetsu','Noboribetsu','Noboribetsu',[(42.49,141.14)]),
('takayama','Takayama and Okuhida','Takayama y Okuhida',[(36.14,137.25),(36.22,137.56)]),('kanazawa','Kanazawa','Kanazawa',[(36.56,136.65),(36.25,136.36)]),('matsuyama','Matsuyama (Dogo Onsen)','Matsuyama (Dogo Onsen)',[(33.85,132.78)]),
('hiroshima','Hiroshima and Miyajima','Hiroshima y Miyajima',[(34.39,132.45),(34.30,132.32)]),('okinawa','Okinawa','Okinawa',[(26.21,127.68),(26.45,127.80),(26.60,127.95)]),('nara','Nara','Nara',[(34.68,135.83)])])
C='london paris new-york rome barcelona amsterdam madrid lisbon berlin prague vienna budapest istanbul athens florence venice milan munich dublin edinburgh copenhagen singapore hong-kong bangkok seoul sydney melbourne-australia san-francisco los-angeles chicago boston washington-dc new-orleans san-diego seattle toronto vancouver montreal miami las-vegas orlando honolulu nashville savannah naples porto seville granada-spain valencia-spain malaga nice brussels bruges hamburg krakow stockholm oslo cairo dubai kuala-lumpur hanoi ho-chi-minh-city mexico-city buenos-aires rio-de-janeiro cape-town agra sorrento bath-united-kingdom york zurich lucerne salzburg interlaken zermatt'.split()
