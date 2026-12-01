// Endereço da página do jogo no itch.io: é o único lugar a trocar.
// Todo link com data-loja passa a apontar para cá. O site nunca tem
// link de download direto: compra e resgate de chave acontecem no itch.io.
const LOJA_ITCH = "https://itsdeimox.itch.io/the-death-life";

document.querySelectorAll("a[data-loja]").forEach((link) => {
  link.href = LOJA_ITCH;
  link.rel = "noopener";
});
