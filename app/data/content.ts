import type { BannerItem, FaqItem } from "~/types"

export const SEED_FAQ: FaqItem[] = [
  {
    id: "faq-compra-1",
    category: "Compra Online",
    question: "Como posso comprar um veículo online?",
    answer:
      "Escolha o modelo, versão, cor e concessionário, preencha os seus dados e submeta o pedido. Depois receberá as instruções para o pagamento por transferência bancária.",
    order: 1,
  },
  {
    id: "faq-compra-2",
    category: "Compra Online",
    question: "Posso alterar a versão ou a cor depois de submeter o pedido?",
    answer:
      "Enquanto o pedido estiver pendente, contacte o concessionário seleccionado para verificar a possibilidade de alteração. Após confirmação do pagamento, as alterações dependem da disponibilidade.",
    order: 2,
  },
  {
    id: "faq-compra-3",
    category: "Compra Online",
    question: "É necessário criar conta para comprar?",
    answer:
      "Sim. A conta permite acompanhar pedidos, comprovativos de pagamento, test drives e favoritos num único lugar.",
    order: 3,
  },
  {
    id: "faq-transferencia-1",
    category: "Transferência Bancária",
    question: "Quais são os dados bancários para pagamento?",
    answer:
      "Os dados bancários fictícios são apresentados na página de pagamento de cada pedido. Nunca efectue transferências reais para os IBAN apresentados nesta demonstração.",
    order: 4,
  },
  {
    id: "faq-transferencia-2",
    category: "Transferência Bancária",
    question: "Qual é o prazo para enviar o comprovativo?",
    answer:
      "O comprovativo deve ser submetido no prazo indicado no pedido. Caso o prazo termine, o pedido pode ser cancelado automaticamente.",
    order: 5,
  },
  {
    id: "faq-transferencia-3",
    category: "Transferência Bancária",
    question: "Quanto tempo demora a confirmação do pagamento?",
    answer:
      "A equipa de vendas analisa o comprovativo e actualiza o estado do pedido. Na demonstração, todos os prazos são simulados.",
    order: 6,
  },
  {
    id: "faq-testdrive-1",
    category: "Test Drive",
    question: "Como agendo um test drive?",
    answer:
      "Escolha o veículo, o concessionário, a data e o período pretendido. A equipa confirma a marcação por contacto telefónico ou email.",
    order: 7,
  },
  {
    id: "faq-testdrive-2",
    category: "Test Drive",
    question: "Preciso de levar documentos?",
    answer:
      "Sim. No dia do test drive deve apresentar carta de condução válida e documento de identificação.",
    order: 8,
  },
  {
    id: "faq-garantia-1",
    category: "Garantia & Pós-venda",
    question: "Que garantia acompanha os veículos?",
    answer:
      "Os veículos novos beneficiam da garantia de fábrica aplicável em Angola. As condições exactas são confirmadas no concessionário.",
    order: 9,
  },
  {
    id: "faq-garantia-2",
    category: "Garantia & Pós-venda",
    question: "Onde posso fazer a manutenção?",
    answer:
      "A manutenção é realizada nos concessionários oficiais indicados na página de concessionários. Consulte a rede disponível antes de agendar.",
    order: 10,
  },
]

export const SEED_BANNERS: BannerItem[] = [
  {
    id: "banner-tucson",
    title: "O novo Hyundai Tucson chegou a Angola",
    subtitle:
      "Design de referência, tecnologia de assistência à condução e conforto para toda a família.",
    ctaLabel: "Descobrir Tucson",
    ctaHref: "/carros/tucson",
    imageId: "banner-tucson",
    active: true,
    order: 1,
  },
  {
    id: "banner-creta",
    title: "Hyundai Creta: pronto para Luanda",
    subtitle:
      "O SUV compacto que combina altura ao solo, eficiência e versatilidade no trânsito urbano.",
    ctaLabel: "Explorar Creta",
    ctaHref: "/carros/creta",
    imageId: "banner-creta",
    active: true,
    order: 2,
  },
  {
    id: "banner-pos-venda",
    title: "Assistência oficial Hyundai",
    subtitle:
      "Rede de concessionários e serviços de pós-venda preparados para acompanhar o seu veículo.",
    ctaLabel: "Ver pós-venda",
    ctaHref: "/pos-venda",
    imageId: "banner-pos-venda",
    active: true,
    order: 3,
  },
]
