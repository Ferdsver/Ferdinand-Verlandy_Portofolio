// Demo split bill: versi kecil dari cara Billink membagi tagihan.
{
  const SERVICE = 0.05;
  const TAX = 0.10;

  const people = [
    { name: "Ferdinand", color: "#c2583c" },
    { name: "Rani", color: "#4f7d3f" },
    { name: "Dimas", color: "#7e4e92" },
  ];

  // owners berisi indeks orang yang ikut makan item tersebut
  const items = [
    { name: "Nasi goreng", price: 35000, owners: [0] },
    { name: "Ayam geprek", price: 28000, owners: [1] },
    { name: "Mie ayam", price: 25000, owners: [2] },
    { name: "Pisang goreng", price: 20000, owners: [0, 1, 2] },
  ];

  const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
  const el = (id) => document.getElementById(id);

  // Membagi total sesuai bobot. Sisa pembulatan diberikan satu per satu
  // ke pecahan terbesar, jadi jumlahnya selalu sama persis dengan total.
  function divide(total, weights) {
    const sum = weights.reduce((a, b) => a + b, 0);
    const exact = weights.map((w) => (total * w) / sum);
    const shares = exact.map(Math.floor);
    const left = total - shares.reduce((a, b) => a + b, 0);
    exact
      .map((value, i) => ({ i, rest: value - shares[i] }))
      .sort((a, b) => b.rest - a.rest)
      .slice(0, left)
      .forEach(({ i }) => shares[i]++);
    return shares;
  }

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const service = Math.round(subtotal * SERVICE);
  const tax = Math.round((subtotal + service) * TAX);
  const total = subtotal + service + tax;

  function render() {
    const weights = people.map((_, p) =>
      items.reduce((sum, item) => sum + (item.owners.includes(p) ? item.price / item.owners.length : 0), 0)
    );
    const shares = divide(total, weights);

    el("bar").innerHTML = shares.map((s, p) => `<i style="flex:${s} 0 0;background:${people[p].color}"></i>`).join("");
    el("people").innerHTML = people
      .map((person, p) => `<li style="--c:${person.color}"><span>${person.name}</span><b>${rupiah(shares[p])}</b></li>`)
      .join("");
  }

  el("items").innerHTML = items
    .map((item, i) => `
      <li>
        <div class="row"><span>${item.name}</span><span>${item.price.toLocaleString("id-ID")}</span></div>
        <div class="who">${people
          .map((person, p) => `<button type="button" style="--c:${person.color}" data-item="${i}" data-person="${p}"
            aria-pressed="${item.owners.includes(p)}" aria-label="${person.name} ikut makan ${item.name}">${person.name[0]}</button>`)
          .join("")}</div>
      </li>`)
    .join("");

  el("sums").innerHTML = `
    <div class="row"><span>Subtotal</span><span>${subtotal.toLocaleString("id-ID")}</span></div>
    <div class="row"><span>Service 5%</span><span>${service.toLocaleString("id-ID")}</span></div>
    <div class="row"><span>Pajak 10%</span><span>${tax.toLocaleString("id-ID")}</span></div>
    <div class="row total"><span>Total</span><span>${rupiah(total)}</span></div>`;

  el("items").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { owners } = items[button.dataset.item];
    const person = Number(button.dataset.person);
    const at = owners.indexOf(person);
    if (at < 0) owners.push(person);
    else if (owners.length > 1) owners.splice(at, 1); // setiap item harus punya minimal satu orang
    button.setAttribute("aria-pressed", owners.includes(person));
    render();
  });

  render();
}
