// Each row gives the target, its reading, an example, and the spoken example.
// Keep both readings explicit because family names and familiar words can change tone.
const lessons = `
小動物
狗 gau2 小狗 siu2 gau2
貓 maau1 花貓 faa1 maau1
魚 jyu4 小魚 siu2 jyu4
兔 tou3 白兔 baak6 tou3
牛 ngau4 小牛 siu2 ngau4
羊 joeng4 山羊 saan1 joeng4
斑 baan1 斑馬 baan1 maa5
馬 maa5 小馬 siu2 maa5
鹿 luk6 小鹿 siu2 luk6
猴 hau4 猴子 hau4 zi2
獅 si1 獅子 si1 zi2
虎 fu2 老虎 lou5 fu2

飛鳥和昆蟲
鳥 niu5 小鳥 siu2 niu5
燕 jin3 燕子 jin3 zi2
鷗 au1 海鷗 hoi2 au1
鷹 jing1 老鷹 lou5 jing1
蟲 cung4 小蟲 siu2 cung4
蝴 wu4 蝴蝶 wu4 dip6
蝶 dip6 蝴蝶 wu4 dip6
蜻 cing1 蜻蜓 cing1 ting4
蜓 ting4 蜻蜓 cing1 ting4
蜜 mat6 蜜蜂 mat6 fung1
蜂 fung1 蜜蜂 mat6 fung1
巢 caau4 蜂巢 fung1 caau4

數字和數量
一 jat1 一個 jat1 go3
二 ji6 二月 ji6 jyut6
三 saam1 三隻 saam1 zek3
四 sei3 四個 sei3 go3
五 ng5 五月 ng5 jyut6
六 luk6 六個 luk6 go3
七 cat1 七隻 cat1 zek3
八 baat3 八月 baat3 jyut6
九 gau2 九個 gau2 go3
十 sap6 十個 sap6 go3
百 baak3 一百 jat1 baak3
千 cin1 一千 jat1 cin1
萬 maan6 一萬 jat1 maan6
兩 loeng5 兩隻 loeng5 zek3
幾 gei2 幾個 gei2 go3
個 go3 一個 jat1 go3
隻 zek3 一隻 jat1 zek3
朵 do2 一朵花 jat1 do2 faa1
束 cuk1 一束花 jat1 cuk1 faa1
片 pin3 一片葉 jat1 pin3 jip6

家人
媽 maa1 媽媽 maa4 maa1
爸 baa1 爸爸 baa4 baa1
姐 ze2 姐姐 ze2 ze2
妹 mui6 妹妹 mui6 mui6
哥 go1 哥哥 go1 go1
弟 dai6 弟弟 dai6 dai6
爺 je4 爺爺 je4 je2
嫲 maa4 嫲嫲 maa4 maa4
公 gung1 公公 gung4 gung1
婆 po4 婆婆 po4 po2
兒 ji4 兒子 ji4 zi2
子 zi2 兒子 ji4 zi2
男 naam4 男子 naam4 zi2
女 neoi5 女子 neoi5 zi2

身體
頭 tau4 頭髮 tau4 faat3
髮 faat3 頭髮 tau4 faat3
骨 gwat1 骨頭 gwat1 tau4
口 hau2 開口 hoi1 hau2
手 sau2 小手 siu2 sau2
足 zuk1 足球 zuk1 kau4
目 muk6 目光 muk6 gwong1
耳 ji5 耳朵 ji5 do2
鼻 bei6 鼻子 bei6 zi2
嘴 zeoi2 嘴巴 zeoi2 baa1
身 san1 身高 san1 gou1
眼 ngaan5 眼睛 ngaan5 zing1
肚 tou5 肚子 tou5 zi2
皮 pei4 果皮 gwo2 pei4

水果和食物
蘿 lo4 蘿蔔 lo4 baak6
蔔 baak6 蘿蔔 lo4 baak6
橙 caang2 橙汁 caang2 zap1
梨 lei4 雪梨 syut3 lei4
香 hoeng1 香蕉 hoeng1 ziu1
蕉 ziu1 香蕉 hoeng1 ziu1
芒 mong1 芒果 mong1 gwo2
果 gwo2 水果 seoi2 gwo2
蘋 ping4 蘋果 ping4 gwo2
薯 syu4 薯片 syu4 pin2
糖 tong4 糖果 tong4 gwo2
餅 beng2 餅乾 beng2 gon1
乾 gon1 餅乾 beng2 gon1
飯 faan6 吃飯 hek3 faan6
奶 naai5 牛奶 ngau4 naai5
茶 caa4 奶茶 naai5 caa4
汽 hei3 汽水 hei3 seoi2

顏色
白 baak6 白兔 baak6 tou3
青 cing1 青草 cing1 cou2
黃 wong4 黃葉 wong4 jip6
藍 laam4 藍天 laam4 tin1
綠 luk6 綠葉 luk6 jip6
紅 hung4 紅花 hung4 faa1
黑 hak1 黑貓 hak1 maau1
紫 zi2 紫花 zi2 faa1
彩 coi2 彩虹 coi2 hung4
虹 hung4 彩虹 coi2 hung4

天空和天氣
天 tin1 天空 tin1 hung1
空 hung1 太空 taai3 hung1
太 taai3 太陽 taai3 joeng4
陽 joeng4 太陽 taai3 joeng4
月 jyut6 月球 jyut6 kau4
星 sing1 星星 sing1 sing1
風 fung1 大風 daai6 fung1
雨 jyu5 下雨 haa6 jyu5
電 din6 閃電 sim2 din6
雷 leoi4 雷聲 leoi4 seng1
雪 syut3 下雪 haa6 syut3
雲 wan4 白雲 baak6 wan4
氣 hei3 天氣 tin1 hei3

大自然
花 faa1 花兒 faa1 ji4
海 hoi2 大海 daai6 hoi2
水 seoi2 喝水 hot3 seoi2
山 saan1 高山 gou1 saan1
火 fo2 大火 daai6 fo2
沙 saa1 沙子 saa1 zi2
石 sek6 石頭 sek6 tau4
田 tin4 田地 tin4 dei6
土 tou2 土地 tou2 dei6
木 muk6 木頭 muk6 tau4
地 dei6 大地 daai6 dei6
禾 wo4 禾田 wo4 tin4
草 cou2 青草 cing1 cou2
池 ci4 池塘 ci4 tong4
塘 tong4 池塘 ci4 tong4
叢 cung4 花叢 faa1 cung4
葉 jip6 樹葉 syu6 jip6
森 sam1 森林 sam1 lam4
林 lam4 森林 sam1 lam4
樹 syu6 大樹 daai6 syu6

時間和四季
早 zou2 早上 zou2 soeng6
午 ng5 中午 zung1 ng5
晚 maan5 晚上 maan5 soeng6
日 jat6 日月 jat6 jyut6
年 nin4 一年 jat1 nin4
春 ceon1 春天 ceon1 tin1
夏 haa6 夏天 haa6 tin1
秋 cau1 秋天 cau1 tin1
冬 dung1 冬天 dung1 tin1

交通和物件
帆 faan4 帆船 faan4 syun4
船 syun4 小船 siu2 syun4
機 gei1 飛機 fei1 gei1
車 ce1 風車 fung1 ce1
巴 baa1 巴士 baa1 si2
士 si6 護士 wu6 si6
球 kau4 氣球 hei3 kau4
傘 saan3 雨傘 jyu5 saan3
牀 cong4 起牀 hei2 cong4
門 mun4 大門 daai6 mun4
紙 zi2 白紙 baak6 zi2
泡 paau3 泡泡 paau3 paau3

學校
學 hok6 上學 soeng5 hok6
老 lou5 老師 lou5 si1
師 si1 老師 lou5 si1
校 haau6 學校 hok6 haau6
同 tung4 同學 tung4 hok6
書 syu1 看書 hon3 syu1
詞 ci4 詞語 ci4 jyu5
信 seon3 寫信 se2 seon3
姓 sing3 姓名 sing3 ming4
名 ming4 姓名 sing3 ming4

方向和位置
東 dung1 東西 dung1 sai1
西 sai1 東西 dung1 sai1
上 soeng6 天上 tin1 soeng6
下 haa6 樹下 syu6 haa6
左 zo2 左手 zo2 sau2
右 jau6 右手 jau6 sau2
中 zung1 中間 zung1 gaan1
前 cin4 前後 cin4 hau6
後 hau6 最後 zeoi3 hau6
裏 leoi5 裏面 leoi5 min6
外 ngoi6 門外 mun4 ngoi6
出 ceot1 出來 ceot1 loi4
入 jap6 出入 ceot1 jap6
進 zeon3 進來 zeon3 loi4
回 wui4 回來 wui4 loi4

動作
來 loi4 出來 ceot1 loi4
吃 hek3 吃飯 hek3 faan6
喝 hot3 喝水 hot3 seoi2
說 syut3 說話 syut3 waa6
到 dou3 飛到 fei1 dou3
吹 ceoi1 吹泡泡 ceoi1 paau3 paau3
玩 waan2 好玩 hou2 waan2
做 zou6 做好 zou6 hou2
留 lau4 留給 lau4 kap1
給 kap1 送給 sung3 kap1
飛 fei1 飛機 fei1 gei1
收 sau1 收起 sau1 hei2
起 hei2 起牀 hei2 cong4
送 sung3 送給 sung3 kap1
帶 daai3 帶來 daai3 loi4
叫 giu3 叫我 giu3 ngo5
過 gwo3 走過 zau2 gwo3
分 fan1 分開 fan1 hoi1
跑 paau2 跑步 paau2 bou6
跟 gan1 跟我 gan1 ngo5
拉 laai1 拉手 laai1 sau2
推 teoi1 推門 teoi1 mun4
坐 co5 坐下 co5 haa6
立 laap6 起立 hei2 laap6
走 zau2 走出 zau2 ceot1
看 hon3 看書 hon3 syu1
聽 teng1 聽書 teng1 syu1
跳 tiu3 跳高 tiu3 gou1
開 hoi1 開門 hoi1 mun4
關 gwaan1 關門 gwaan1 mun4
放 fong3 放下 fong3 haa6
拿 naa4 拿起 naa4 hei2

模樣和感覺
很 han2 很好 han2 hou2
好 hou2 很好 han2 hou2
小 siu2 小狗 siu2 gau2
大 daai6 大海 daai6 hoi2
多 do1 多少 do1 siu2
少 siu2 多少 do1 siu2
亂 lyun6 亂跑 lyun6 paau2
高 gou1 高山 gou1 saan1
亮 loeng6 月亮 jyut6 loeng6
頑 waan4 頑皮 waan4 pei4
痛 tung3 頭痛 tau4 tung3
貪 taam1 貪吃 taam1 hek3
餓 ngo6 肚子餓 tou5 zi2 ngo6
快 faai3 快跑 faai3 paau2
安 on1 早安 zou2 on1
愛 oi3 愛你 oi3 nei5
慢 maan6 慢走 maan6 zau2
熱 jit6 熱水 jit6 seoi2
冷 laang5 冷水 laang5 seoi2
忙 mong4 很忙 han2 mong4

聲音
哎 aai1 哎喲 aai1 jo1
喲 jo1 哎喲 aai1 jo1
哇 waa1 哇哇 waa1 waa1
喵 miu1 喵喵 miu1 miu1
吱 zi1 吱吱 zi1 zi1
哞 mau4 哞哞 mau4 mau4
汪 wong1 汪汪 wong1 wong1
咩 me1 咩咩 me1 me1

你我和問句
人 jan4 太空人 taai3 hung1 jan4
我 ngo5 我們 ngo5 mun4
你 nei5 你好 nei5 hou2
他 taa1 他們 taa1 mun4
們 mun4 他們 taa1 mun4
它 taa1 它們 taa1 mun4
誰 seoi4 是誰 si6 seoi4
呢 ne1 你呢 nei5 ne1
嗎 maa1 好嗎 hou2 maa1
為 wai6 為什麼 wai6 sam6 mo1
什 sam6 什麼 sam6 mo1
麼 mo1 什麼 sam6 mo1
這 ze5 這個 ze5 go3
那 naa5 那個 naa5 go3
哪 naa5 哪裏 naa5 leoi5
請 cing2 請客 cing2 haak3
客 haak3 請客 cing2 haak3

常用字
都 dou1 都好 dou1 hou2
不 bat1 不肯 bat1 hang2
肯 hang2 不肯 bat1 hang2
得 dak1 吃得好 hek3 dak1 hou2
和 wo4 我和你 ngo5 wo4 nei5
了 liu5 走了 zau2 liu5
是 si6 不是 bat1 si6
在 zoi6 在家 zoi6 gaa1
最 zeoi3 最後 zeoi3 hau6
沒 mut6 沒有 mut6 jau5
有 jau5 沒有 mut6 jau5
可 ho2 可愛 ho2 oi3
的 dik1 我的 ngo5 dik1
世 sai3 世界 sai3 gaai3
要 jiu3 我要 ngo5 jiu3
就 zau6 就是 zau6 si6
又 jau6 又來 jau6 loi4
會 wui5 會飛 wui5 fei1
能 nang4 能夠 nang4 gau3
再 zoi3 再來 zoi3 loi4
`.trim().split('\n\n')

export const characters = lessons.flatMap(lesson => {
  const [group,...rows] = lesson.split('\n')
  return rows.map(row => {
    const [char,sound,word,...syllables] = row.split(' ')
    return {char,group,word,sound,reading:syllables.join(' ')}
  })
})

export const groups = [...new Set(characters.map(item => item.group))]
