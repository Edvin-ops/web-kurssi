# Saavutettavuuskatselmus

Sivusto/projekti: Kuivasjärven Rantasaunat  
Testattu: 14.12.2026  
Laite ja selain: Tietokone (Windows), Microsoft Edge

## Tarkastetut asiat

### Näppäimistökäyttö
- Havainto: Navigointivalikon linkit (`<a>`) toimivat näppäimistön `Tab`- ja `Enter`-näppäimillä luonnollisessa järjestyksessä ylhäältä alas. Sivun alussa ei kuitenkaan ole hyppylinkkiä suoraan pääsisältöön (`<main>`), joten valikko on selattava läpi jokaisella sivulla.
- Tulos: Toimii osittain (parannettavaa hyppylinkissä ja `:focus-visible`-korostuksessa).

### Otsikot ja rakenne
- Havainto: Sivuston kieli on määritelty oikein (`lang="fi"`), ja rakenne käyttää semanttisia elementtejä (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`). Otsikkohierarkia on looginen (`<h1>` pääotsikkona ja `<h2>` alaotsikoina).
- Tulos: Kunnossa.

### Linkit ja painikkeet
- Havainto: Linkkien tekstit (*Etusivu*, *Saunatarjonta*, *Varaustilanne*, *Varauspyyntö*) ovat selkeitä ja kuvaavat kohdesivun tarkoituksen. Aktiivista sivua ei ole kuitenkaan merkitty valikossa ohjelmallisesti (`aria-current="page"`).
- Tulos: Kunnossa (pieni kehityskohde aktiivisen sivun merkitsemisessä).

### Lomakkeet ja virheilmoitukset
- Havainto: Etusivun dynaamisissa osioissa (*Ajankohtaista* ja *Yhteystiedot ja aukioloajat*) on käytetty `aria-live="polite"`-attribuuttia tilapäivitysten ilmoittamiseen ruudunlukijalle. Varsinainen varauspyyntölomake sijaitsee erillisellä `contact.html`-sivulla.
- Tulos: Kunnossa etusivun dynaamisten ilmoitusten osalta.

### Värit ja kontrasti
- Havainto: Perustekstien ja taustan välinen kontrasti on selkeä ja helppolukuinen, eikä pelkkää väriä käytetä ainoana tiedon välittäjänä.
- Tulos: Kunnossa.

### Mobiili / zoomaus
- Havainto: Sivustolla on `<meta name="viewport" content="width=device-width, initial-scale=1.0">` -asetus, ja sisältö mukautuu kapealle näytölle sekä 200 % suurennokselle ilman, että teksti leikkautuu pois.
- Tulos: Kunnossa.

## Löydökset ja korjausehdotukset

1. **Hyppylinkki suoraan pääsisältöön puuttuu (Skip link)**
   - **Ongelma:** Näppäimistö- ja ruudunlukijakäyttäjät joutuvat tabuloimaan navigaatiovalikon jokaisen linkin läpi päästäkseen sivun varsinaiseen sisältöön.
   - **Korjausehdotus:** Lisää `<body>`-elementin alkuun ”Siirry pääsisältöön” -linkki (`<a href="#main-content">`), joka tulee näkyviin näppäimistökohdistuksella.

2. **Aktiivista sivua ei ole merkitty navigaatiovalikkoon**
   - **Ongelma:** Ruudunlukijalle ei välity ohjelmallisesti, millä sivulla käyttäjä parhaillaan on.
   - **Korjausehdotus:** Lisää kunkin sivun nykyiseen valikkolinkkiin attribuutti `aria-current="page"` ja erota se selkeästi myös visuaalisesti.

3. **Näppäimistökohdistuksen (Focus) korostus ja varasisältö**
   - **Ongelma:** Selainoletuksen mukainen kohdistusrengas voi jäädä huomaamattomaksi nopeasti näppäimistöllä liikkuessa, ja yhteystiedot riippuvat JavaScriptin latautumisesta.
   - **Korjausehdotus:** Määrittele CSS:ssä selkeä ja korkeakontrastinen `:focus-visible`-tyyli kaikille linkeille ja painikkeille sekä lisää alatunnisteeseen staattiset perusyhteystiedot.

## Mikä toimii hyvin

- HTML-rakenteessa on määritelty sivuston kieli (`lang="fi"`) ja käytetty semanttisia elementtejä (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`).
- Otsikkorakenne (`<h1>` ja `<h2>`) on selkeä ja looginen.
- Dynaamisten osioiden tilaviesteissä on käytetty `aria-live="polite"`-attribuuttia ruudunlukijoiden tukemiseksi.
- Navigaatiolinkkien tekstit ovat lyhyitä, kuvaavia ja yksiselitteisiä.