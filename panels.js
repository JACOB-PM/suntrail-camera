// Sixteen square displays follow 22 rows of bilingual fascia signs.
export const labels=[
 '星河 COCO PARK','皇庭广场  WONGTEE','领展中心城','卓悦中心  ONE AVENUE',
 '海岸城  COASTAL CITY','来福士  Raffles City','金光华广场','益田假日广场',
 '海雅缤纷城','万象前海  MIXC','壹方天地  UNI WORLD','茂业天地  MOI',
 'BEVERLY CENTER','Westfield','FARMERS','MARKET',
 'THE GROVE','OVATION','TWO RODEO','L.A. LIVE',
 'AMERICANA','CITYWALK','SANTA MONICA','CENTURY CITY',
 '优衣库  UNIQLO','无印良品  MUJI','探 鱼','百老汇影城',
 'H&M','盒马鲜生','屈臣氏  watsons','星巴克咖啡',
 '喜茶  HEYTEA','奈雪的茶','LI-NING','HUAWEI',
 'TOM FORD','LONGINES','名创优品','小米之家',
 '华润万家','大家乐','永辉超市','阿嬷手作',
 '海底捞火锅','中国工商银行','gaga','西贝莜面村',
 '周大福','L’OCCITANE','GAP','CHANEL',
 '霸王茶姬','瑞幸咖啡','麦当劳','贡茶',
 'DIOR','ESTÉE LAUDER','BALENCIAGA','TIFFANY & CO.',
 'BURBERRY','BANANA REPUBLIC','CHEESECAKE FACTORY','YARD HOUSE',
 'STARBUCKS','KATSUYA','BARNES & NOBLE','AMC',
 'COFFEE','FRESH PRODUCE','BAKERY','FLOWERS',
 'DOLBY THEATRE','Hollywood','VIA RODEO','BOX OFFICE',
 '电影院  CINEMA','ENTRANCE   入口','一层   1F   →','CITY GARDEN',
 '海岸影城','万象天地','壹方城  UNIWALK','深业上城',
 '万象城  THE MIXC','ENTRANCE','GRAND CENTRAL','LOS ANGELES'
]
export const atlasW=1536,atlasH=1968
export const tile=i=>i<88?[i%4*384,(i>>2)*72,384,72]:[i%8*192,1584+((i-88)>>3)*192,192,192]
