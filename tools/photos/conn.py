import json,glob
B='https://q-xx.bstatic.com/xdata/images/hotel/max500/';Z='&o=&a=8132308'
# key: page|hotel start -> (img, k, la, lo)
R={
"gyms/rouen|ibis":("948531895","efd49e1887dd990dfb7716a0f93b3e0e1c1fb0118f10598d6e6185f24ece4cb3",49.435723,1.102731),
"rouen|ibis":("948531895","efd49e1887dd990dfb7716a0f93b3e0e1c1fb0118f10598d6e6185f24ece4cb3",49.435723,1.102731),
"pools/las-vegas|Mandalay":("598218130","549880b69c7f18c4028c98f599afd6594d7e0edcb29f30e4bc8806b54e64c3d6",36.092099,-115.174533),
"pools/aarhus|Belle":("913178363","2a01f1a7de0bbf899684d296ad15d35feafa414ab71981deb1e42baefc72caf4",56.149396,10.211591),
"luxor|Qasr":("943483469","199d33a570c3088ede18f68d71f1121f28a589da0a1f901a9200880e005260b3",25.700335,32.631461),
"amiens|You":("952487778","363822920cf59ac573cf13c7eb815f482938c94804d30c600a2ab2c0cda5d672",49.89109,2.313307),
"pools/albufeira|Vila":("308183933","9bf6ee5d0384286c5de7af1361ffeab9a3cfc45fad16f1679c8c2aa19d1c91f4",37.090377,-8.243904),
"pools/copenhagen|Manon":("902029379","20a3cb746fe901b4732c23d3260cb64800b38c7457771c83700a847b3791b8da",55.680402,12.561225),
"gyms/nicosia|Hilton":("484069576","6d10cf4f9d36bd2ce4a2c7c3fb6a6b373d7de1eda95d7dc4a0a49e52009f25b2",35.163236,33.327885),
"pools/angers|Le Ch":("286521664","2c7f9243d6c62154576441f0fc2209beb67d768304ea06fc33147b29a7a734cd",47.500937,-0.564485),
"pools/side|Primasol":("71877049","e3c192ba0313fdaf43f70abc5afeb8183769c6d13438ab73e389b6a6d29d3bb4",36.810677,31.346088),
"pools/bali|Puri":("801350978","821b341f72c6f5f47e70575471b09e90ae48b762542e8ede992bf7a78e9bdfd2",-8.430464,114.818338),
"pools/cape-town|Taj":("731112689","69126e35c870813e822887fc6ca33e02ee1778ada18233258d34441c06fffcbd",-33.924368,18.419621),
"pools/marbella|Iberostar":("470674266","5f986a61d4f94839e0cd59f7e94ce2a892627f847bd869b811012a9ae4efbae4",36.49771,-4.94248),
"pools/shimla|Wildflower":("49282847","fc23591b72c0de580800534c1f3dcb032d6485ab04d1a6c5680622f2fc6cfb2f",31.112034,77.247791),
"pools/clermont-ferrand|ibis":("952600256","9aec271348cd96501049ae30a929ab560a64853b81acaa5742e42f18a9e77aec",45.760342,3.142599),
"pools/katowice|Hotel Ba":("791363539","b2d9ac808a80569f3c586161bd09d5b24a915b326ea464b39add207e177608f1",50.197111,18.98192),
"pools/wroclaw|Hotel Gem":("51451167","83319c9396c641b46cdb5be69b5427f52575f460b2e219c12b2f6f9e71ec2f3c",51.123599,17.071918),
"pools/legian|SONO":("582157028","50ff464e66057cdd03105c1a7e37145494bd2dab42801da9ee870903f07e0baf",-8.700958,115.165925),
"pools/denver|The Westin":("615045527","e5c7d7bb14daa9036a1532b78cb34e49651beb7020e37ba3a7ec328ff038f84c",39.749037,-104.995552),
"pools/ankara|CONNECT":("347613941","df31202ca37dee56083b518d72b392ed6692523c5821a92ef983fa62b9b56e06",40.202264,32.690477),
"pools/bytom|Hotel Lantier":("953812981","89ed9cc12e8ddc161c54471faf1cc61496a8a92cbe3e4f375c1069b4c8b59d2b",50.328624,18.931076),
"pools/cherkasy|Hotel Selena":("335880091","fc33dee2cfd647ffc76760aa4efd178aac76493a1c912d4e2096eb5a90dfc43a",49.504322,31.961728),
"pools/hangzhou|Dc Hotel":("932488184","16eb3b241b20b29dc49daf56a523c7465eabf4d7457684d0c884fbbacac6936a",30.27415,120.15515),
"pools/jaipur|Ikaki":("157058426","22a929a81ae8196fe46b9d2c38650988a626042e2586fb2dfcee01770bbe667e",26.885933,75.8293),
"pools/constanta|Arena":("4985727","f3b84e4825ad5ae26e54b3c567bf3690f9dd265724269ee92d8fce1cbf8246f0",44.286061,28.617462),
"pools/trabzon|Vela":("939117878","2be2316d4f5ee51805a2123c0fcc8edde64d4c6b5c4f5061d22c23dabc766bba",40.988447,39.754047),
"pools/rabat|Riad":("873704629","1f78137ead69aa06a57c8d751eba0ec26c41b0b1e5ef992ae62f3d1ddb437b60",34.025907,-6.837238),
"pools/ravenna|Tenuta":("711794904","5351cd565d00f548e612346df68918aa73263cf1f99b1cf0fe18ee11cdf3809d",44.362091,12.128371),
"pools/narbonne|Ch":("472072501","cf020817d727f0721690c645a7d4eed5231e351cf7c5af0bbf3a7ccc17aa8124",43.175858,3.11235),
"pools/modena|Hotel Le":("308186822","3d1cac96d6c1ba9294c11ab855341b75007620788564e7c304c2b5494cb69884",44.613842,10.875781),
"pools/vienna|Premium":("896476668","1c625c68d9cf21274068024b6f0c27dcbe74347d6de2b8ae9f4097f0a37e180f",48.19305,16.310103),
"pools/yaounde|K":("845720385","9d96cb5e6d833a04ac0586107d2c510a4b5951e5df834d87c0671ff9755b1efd",3.878021,11.525883),
"pools/puerto-princesa|Merili":("931779782","9ccad27a7d838c6c27d3399617711b6311c296ee5075f61d3bc7672d3da33d83",9.814145,118.735666),
"pools/vodice|Hotel Orion":("290282494","593f5e2fb14a1ca7af3e3b1595d03f3a6c89abbdbbb5be08c93f554281df5964",43.761819,15.786602),
"pools/amarante|Maison":("890918421","60c222a77aaebb12a8c0305c231e8b8a875491b7c1635b43f77391ffbe98159e",41.320887,-8.115073),
"pools/qingdao|Laoshan":("733508278","60960c22cc974ed19c95fe3f3894be041f16d29d9cda9181897a6a9cc49f0b77",36.128281,120.623589),
"pools/brindisi|Santo":("677203699","3a912f0f4f2c7a5ddacd4faae871a54ef0408fc459436fe83410c3b840bf39f1",40.637565,17.948083),
"gyms/new-delhi|Pause":("954741263","7006fab89226b30e450d939b8e9b435260231c6bc48bf8587b7741412266589a",28.560567,77.250593),
"pools/caraguatatuba|Pousada":("839178793","8a9fe5a72ca2c448b094f1502d0b15535f1caa89745c0f98fd976219d432d035",-23.683245,-45.439487),
}
left=json.load(open('left2.json'));out={};rest=[]
for p,h,c,cc in left:
  k=[v for a,v in R.items() if a.split('|')[0]==p[1:] and h.startswith(a.split('|')[1])]
  if k: i,kk,la,lo=k[0];out[p+'|'+h]=dict(url=f'{B}{i}.jpg?k={kk}{Z}',la=la,lo=lo)
  else: rest.append([p,h,c,cc])
json.dump(out,open('conn.json','w'),ensure_ascii=False);json.dump(rest,open('rest.json','w'),ensure_ascii=False)
print(len(out),len(R),len(rest))
import urllib.request
for k,v in out.items():
  try:
    r=urllib.request.urlopen(urllib.request.Request(v['url'],headers={'User-Agent':'Mozilla/5.0'}),timeout=15);b=r.read()
    if r.status!=200 or len(b)<5000: print('MAL',k,r.status,len(b))
  except Exception as e: print('ERR',k,e)
