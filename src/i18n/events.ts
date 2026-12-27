import type { Locale } from "~/i18n/locale";

type EventText = { title: string; description: string };

/** The timeline's events, by their English title in src/data/events.ts. */
export const eventTranslations: Record<
	string,
	Record<Exclude<Locale, "en">, EventText>
> = {
	"American Revolution": {
		es: {
			title: `Revolución estadounidense`,
			description: `Tras una dura guerra por la independencia de Gran Bretaña, George Washington es elegido primer presidente de los Estados Unidos. La Revolución estadounidense inspirará movimientos independentistas en toda América Latina.`,
		},
		pt: {
			title: `Revolução Americana`,
			description: `Após uma dura guerra pela independência da Grã-Bretanha, George Washington é eleito o primeiro presidente dos Estados Unidos. A Revolução Americana inspirará movimentos de independência em toda a América Latina.`,
		},
	},
	"Haitian Revolution": {
		es: {
			title: `Revolución haitiana`,
			description: `Toussaint Louverture lidera con éxito una revuelta de esclavos en Haití, que da lugar a la primera república negra del mundo y, con ello, al comienzo de la historia poscolonial de América Latina.`,
		},
		pt: {
			title: `Revolução Haitiana`,
			description: `Toussaint Louverture lidera com sucesso uma revolta de escravizados no Haiti, que dá origem à primeira república negra do mundo e, com isso, ao início da história pós-colonial da América Latina.`,
		},
	},
	"May Revolution": {
		es: {
			title: `Revolución de Mayo`,
			description: `La Revolución de Mayo tuvo lugar en mayo de 1810 en Buenos Aires, Argentina, como respuesta a la invasión napoleónica de España y a la crisis política que provocó. Tuvo como resultado la destitución del virrey español y la formación de un gobierno local conocido como la Primera Junta.`,
		},
		pt: {
			title: `Revolução de Maio`,
			description: `A Revolução de Maio ocorreu em maio de 1810 em Buenos Aires, Argentina, em resposta à invasão napoleônica da Espanha e à crise política que ela causou. Resultou na destituição do vice-rei espanhol e na formação de um governo local conhecido como Primeira Junta.`,
		},
	},
	"Colombian Declaration of Independence": {
		es: {
			title: `Declaración de Independencia de Colombia`,
			description: `Colombia declara su independencia de España. Bajo el liderazgo de figuras como Simón Bolívar, Colombia luchará contra España durante la década siguiente. El éxito de la revolución llevará finalmente a la creación de un Estado independiente conocido como la Gran Colombia, que abarcará las actuales Colombia, Venezuela, Ecuador y Panamá.`,
		},
		pt: {
			title: `Declaração de Independência da Colômbia`,
			description: `A Colômbia declara sua independência da Espanha. Sob a liderança de figuras como Simón Bolívar, a Colômbia lutará contra a Espanha durante a década seguinte. O sucesso da revolução levará à criação de um Estado independente conhecido como Grã-Colômbia, que abrangerá as atuais Colômbia, Venezuela, Equador e Panamá.`,
		},
	},
	"Mexican War of Independence": {
		es: {
			title: `Guerra de Independencia de México`,
			description: `La Guerra de Independencia de México fue una serie de luchas locales y regionales que se libraron de 1810 a 1821 y que llevaron a México a independizarse de España. Liderado por figuras como Miguel Hidalgo, José María Morelos y Agustín de Iturbide, el conflicto culminó con la caída del gobierno realista y el establecimiento de un México independiente bajo una república federal.`,
		},
		pt: {
			title: `Guerra da Independência do México`,
			description: `A Guerra da Independência do México foi uma série de lutas locais e regionais travadas de 1810 a 1821, que levou o México a se tornar independente da Espanha. Liderado por figuras como Miguel Hidalgo, José María Morelos e Agustín de Iturbide, o conflito culminou com a queda do governo realista e o estabelecimento de um México independente sob uma república federal.`,
		},
	},
	"Federal Republic of Central America": {
		es: {
			title: `República Federal de Centroamérica`,
			description: `Cinco estados centroamericanos forman la República Federal de Centroamérica tras declarar su independencia de España, con capital en la Ciudad de Guatemala. La unión durará hasta 1838.`,
		},
		pt: {
			title: `República Federal da América Central`,
			description: `Cinco estados centro-americanos formam a República Federal da América Central após declararem sua independência da Espanha, com capital na Cidade da Guatemala. A união durará até 1838.`,
		},
	},
	"Battle of Ayacucho": {
		es: {
			title: `Batalla de Ayacucho`,
			description: `La batalla de Ayacucho fue un enfrentamiento militar crucial de la guerra de independencia del Perú, dirigido por Antonio José de Sucre, lugarteniente de Simón Bolívar. La victoria decisiva de las fuerzas patriotas dará lugar a la independencia de Perú y Bolivia, y al fin del dominio español en América del Sur.`,
		},
		pt: {
			title: `Batalha de Ayacucho`,
			description: `A Batalha de Ayacucho foi um confronto militar crucial da guerra de independência do Peru, liderado por Antonio José de Sucre, lugar-tenente de Simón Bolívar. A vitória decisiva das forças patriotas resultará na independência do Peru e da Bolívia, e no fim do domínio espanhol na América do Sul.`,
		},
	},
	"Mexican-American War": {
		es: {
			title: `Guerra entre México y Estados Unidos`,
			description: `La guerra entre México y Estados Unidos se libró de 1846 a 1848, desencadenada por la anexión estadounidense de Texas. Estados Unidos invadió México y acabó tomando la Ciudad de México, lo que llevó a México a ceder una parte considerable de su territorio a los Estados Unidos.`,
		},
		pt: {
			title: `Guerra Mexicano-Americana`,
			description: `A Guerra Mexicano-Americana foi travada de 1846 a 1848, desencadeada pela anexação do Texas pelos Estados Unidos. Os Estados Unidos invadiram o México e acabaram tomando a Cidade do México, o que levou o México a ceder uma parte considerável de seu território aos Estados Unidos.`,
		},
	},
	"Paraguayan War": {
		es: {
			title: `Guerra de la Triple Alianza`,
			description: `La Guerra de la Triple Alianza, también llamada Guerra del Paraguay, tuvo lugar entre 1864 y 1870 y enfrentó a Paraguay con la Triple Alianza, formada por Argentina, Brasil y Uruguay. Fue el conflicto más mortífero de la historia de América Latina, y dejó a Paraguay con enormes bajas y pérdidas de territorio. Tras la derrota de Paraguay en la guerra convencional, el conflicto derivó en una guerra de guerrillas total, pues el obstinado presidente Francisco Solano López se negó a rendirse hasta su muerte en 1870. El número de muertos fue inmenso: algunas estimaciones sitúan las pérdidas de hombres paraguayos en hasta el 90 % de la población total.`,
		},
		pt: {
			title: `Guerra do Paraguai`,
			description: `A Guerra do Paraguai, também chamada de Guerra da Tríplice Aliança, ocorreu entre 1864 e 1870 e opôs o Paraguai à Tríplice Aliança, formada por Argentina, Brasil e Uruguai. Foi o conflito mais mortífero da história da América Latina, e deixou o Paraguai com enormes baixas e perdas de território. Após a derrota do Paraguai na guerra convencional, o conflito se transformou em uma guerra de guerrilha total, já que o obstinado presidente Francisco Solano López se recusou a se render até sua morte em 1870. O número de mortos foi imenso: algumas estimativas colocam as perdas de homens paraguaios em até 90% da população total.`,
		},
	},
	"War of the Pacific": {
		es: {
			title: `Guerra del Pacífico`,
			description: `La Guerra del Pacífico fue un conflicto entre Chile y una alianza de Bolivia y Perú que duró de 1879 a 1884, provocado por una disputa sobre los impuestos al salitre. Chile salió victorioso: ganó territorio de Perú y Bolivia, y dejó a Bolivia sin salida al mar de forma permanente.`,
		},
		pt: {
			title: `Guerra do Pacífico`,
			description: `A Guerra do Pacífico foi um conflito entre o Chile e uma aliança de Bolívia e Peru que durou de 1879 a 1884, provocado por uma disputa sobre os impostos do salitre. O Chile saiu vitorioso: ganhou território do Peru e da Bolívia, e deixou a Bolívia permanentemente sem saída para o mar.`,
		},
	},
	"Spanish-American War": {
		es: {
			title: `Guerra hispano-estadounidense`,
			description: `La guerra hispano-estadounidense, que tuvo lugar de abril a agosto de 1898, se desencadenó por la explosión del USS Maine en el puerto de La Habana y llevó a los Estados Unidos a intervenir en la Guerra de Independencia de Cuba. La guerra llevará a la independencia de Cuba, y Estados Unidos obtendrá el control de Puerto Rico, Guam y Filipinas.`,
		},
		pt: {
			title: `Guerra Hispano-Americana`,
			description: `A Guerra Hispano-Americana, que ocorreu de abril a agosto de 1898, foi desencadeada pela explosão do USS Maine no porto de Havana e levou os Estados Unidos a intervir na Guerra de Independência de Cuba. A guerra levará à independência de Cuba, e os Estados Unidos obterão o controle de Porto Rico, Guam e Filipinas.`,
		},
	},
	"Mexican Revolution": {
		es: {
			title: `Revolución mexicana`,
			description: `El gobierno cada vez más impopular de Porfirio Díaz da lugar al inicio de la Revolución mexicana, que durará hasta 1920. La revolución llevará a la creación del Partido Revolucionario Institucional (PRI), que dominará la política mexicana durante los siguientes 70 años.`,
		},
		pt: {
			title: `Revolução Mexicana`,
			description: `O governo cada vez mais impopular de Porfirio Díaz leva ao início da Revolução Mexicana, que durará até 1920. A revolução levará à criação do Partido Revolucionario Institucional (PRI), que dominará a política mexicana pelos 70 anos seguintes.`,
		},
	},
	"Cuban Revolution": {
		es: {
			title: `Revolución cubana`,
			description: `Fidel Castro lidera una revolución victoriosa en Cuba y derroca al régimen de Batista, respaldado por Estados Unidos. La Revolución cubana inspirará movimientos de izquierda en toda América Latina y llevará en 1961 a la fallida invasión de Bahía de Cochinos, también respaldada por Estados Unidos.`,
		},
		pt: {
			title: `Revolução Cubana`,
			description: `Fidel Castro lidera uma revolução vitoriosa em Cuba e derruba o regime de Batista, apoiado pelos Estados Unidos. A Revolução Cubana inspirará movimentos de esquerda em toda a América Latina e levará, em 1961, à fracassada invasão da Baía dos Porcos, também apoiada pelos Estados Unidos.`,
		},
	},
	"Operation Condor": {
		es: {
			title: `Operación Cóndor`,
			description: `Pinochet toma el poder en Chile. Es el más famoso de los golpes de Estado respaldados por Estados Unidos en América Latina. La Operación Cóndor es una campaña respaldada por Estados Unidos para derrocar gobiernos de izquierda en América Latina durante el punto álgido de la Guerra Fría.`,
		},
		pt: {
			title: `Operação Condor`,
			description: `Pinochet toma o poder no Chile. É o mais famoso dos golpes de Estado apoiados pelos Estados Unidos na América Latina. A Operação Condor é uma campanha apoiada pelos Estados Unidos para derrubar governos de esquerda na América Latina durante o auge da Guerra Fria.`,
		},
	},
	"Return to Democracy": {
		es: {
			title: `Retorno a la democracia`,
			description: `Jaime Roldós es elegido presidente de Ecuador, lo que marca el comienzo del retorno a la democracia en América Latina. Durante los quince años siguientes, veinte países de América Latina volverán a la democracia tras décadas de gobiernos militares.`,
		},
		pt: {
			title: `Retorno à democracia`,
			description: `Jaime Roldós é eleito presidente do Equador, marcando o início do retorno à democracia na América Latina. Nos quinze anos seguintes, vinte países da América Latina voltarão à democracia após décadas de governos militares.`,
		},
	},
	"First Pink Tide": {
		es: {
			title: `Primera marea rosa`,
			description: `Daniel Ortega es elegido presidente de Nicaragua, tras los pasos de líderes como Hugo Chávez en Venezuela, Evo Morales en Bolivia y Néstor Kirchner en Argentina. En la década siguiente, casi todos los países de América del Sur elegirán un gobierno «rosa», es decir, de tendencia izquierdista.`,
		},
		pt: {
			title: `Primeira onda rosa`,
			description: `Daniel Ortega é eleito presidente da Nicarágua, seguindo os passos de líderes como Hugo Chávez na Venezuela, Evo Morales na Bolívia e Néstor Kirchner na Argentina. Na década seguinte, quase todos os países da América do Sul elegerão um governo "rosa", ou seja, de tendência de esquerda.`,
		},
	},
	"Swing to the Populist Right": {
		es: {
			title: `Giro a la derecha populista`,
			description: `Jair Bolsonaro es elegido presidente de Brasil, lo que continúa un giro mundial hacia la derecha populista. Tras los pasos de líderes como Donald Trump en Estados Unidos, la primera marea rosa ha terminado definitivamente en toda América Latina.`,
		},
		pt: {
			title: `Guinada à direita populista`,
			description: `Jair Bolsonaro é eleito presidente do Brasil, dando continuidade a uma guinada mundial em direção à direita populista. Seguindo os passos de líderes como Donald Trump nos Estados Unidos, a primeira onda rosa terminou definitivamente em toda a América Latina.`,
		},
	},
	"Second Pink Tide": {
		es: {
			title: `Segunda marea rosa`,
			description: `Lula da Silva es elegido presidente de Brasil, lo que culmina una segunda ola de líderes de izquierda elegidos en América Latina, con líderes como AMLO en México, Gustavo Petro en Colombia, Gabriel Boric en Chile y un resurgido Nicolás Maduro en Venezuela dominando el panorama político.`,
		},
		pt: {
			title: `Segunda onda rosa`,
			description: `Lula da Silva é eleito presidente do Brasil, coroando uma segunda onda de líderes de esquerda eleitos na América Latina, com líderes como AMLO no México, Gustavo Petro na Colômbia, Gabriel Boric no Chile e um ressurgido Nicolás Maduro na Venezuela dominando o cenário político.`,
		},
	},
	"End of Second Pink Tide": {
		es: {
			title: `Fin de la segunda marea rosa`,
			description: `El MAS pierde las elecciones con una derrota aplastante, lo que lleva a Bolivia hacia la derecha por primera vez en dos décadas. Esto sigue una tendencia de derrotas de la izquierda en toda la región y marca un claro final de la segunda marea rosa.`,
		},
		pt: {
			title: `Fim da segunda onda rosa`,
			description: `O MAS perde as eleições com uma derrota esmagadora, levando a Bolívia para a direita pela primeira vez em duas décadas. Isso segue uma tendência de derrotas da esquerda em toda a região e marca um claro fim da segunda onda rosa.`,
		},
	},
	"Capture of Nicolás Maduro": {
		es: {
			title: `Captura de Nicolás Maduro`,
			description: `Maduro es capturado en Caracas por fuerzas especiales de Estados Unidos durante una incursión autorizada por Donald Trump. Es extraditado a Estados Unidos, donde se enfrenta a un juicio por cargos de narcotráfico. La vicepresidenta Delcy Rodríguez asume la presidencia de facto de Venezuela.`,
		},
		pt: {
			title: `Captura de Nicolás Maduro`,
			description: `Maduro é capturado em Caracas por forças especiais dos Estados Unidos durante uma incursão autorizada por Donald Trump. Ele é extraditado para os Estados Unidos, onde enfrenta julgamento por acusações de tráfico de drogas. A vice-presidente Delcy Rodríguez assume a presidência de facto da Venezuela.`,
		},
	},
};

export const translateEvent = (
	title: string,
	description: string,
	locale: Locale,
): EventText =>
	locale === `en`
		? { title, description }
		: (eventTranslations[title]?.[locale] ?? { title, description });
