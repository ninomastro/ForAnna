/*  I REGALI DI ANNA
    Per aggiungerne uno nuovo:
      1. metti la sua pagina nella cartella "regali", per esempio regali/natale.html
      2. copia uno dei blocchi { ... } qui sotto, incollalo nella lista e cambia i testi
    L'ordine si sistema da solo: il più recente sta davanti.

    titolo    il nome sul biglietto
    frase     una riga breve sotto il titolo
    data      anno-mese-giorno. Se è nel futuro, il pacco si vede ma resta chiuso fino a quel giorno
    pagina    il file da aprire
    simbolo   il disegnino sul pacco (una emoji)
    carta     colore del pacco        nastro   colore del nastro
    nascosto  true per non mostrarlo
    giaAperto true se Anna lo conosce già: mostra subito titolo e frase

    Finché Anna non lo apre, un regalo si presenta come "Nuovo regalo" con l'etichetta NEW.
    Dopo che lo ha aperto compaiono titolo e frase, e quando la data è passata l'etichetta diventa OLD.
*/
const REGALI = [
  {
    titolo: "Un regalo per Anna",
    frase: "Due topini e una margherita",
    data: "2026-12-28",
    pagina: "regali/topini.html",
    simbolo: "🌼",
    carta: "#e0647f",
    nastro: "#fff2c2"
  },
  {
    titolo: "Buon compleanno",
    frase: "Il tuo biglietto, con una sorpresa da scegliere",
    data: "2026-06-15",
    pagina: "regali/compleanno.html",
    giaAperto: true,
    simbolo: "🎂",
    carta: "#3f4a86",
    nastro: "#f3c14b"
  },
  {
    titolo: "Cena a sorpresa",
    frase: "La nostra serata",
    data: "2026-07-01",
    pagina: "regali/cena.html",
    simbolo: "🕯️",
    carta: "#8a3b52",
    nastro: "#f3c14b",
    nascosto: true
  }
];
