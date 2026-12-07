const site = {
    name: "EJMT",
    tagline: "A brighter kind of milk tea break.",
    businessSlug: "terra-mango-local",
    heroImage: "./assets/images/hero.png",
    orderingActions: [
        {
            id: "phone",
            label: "Phone",
            logo: "./assets/icons/phone-call.png",
            phoneNumbers: [
                { label: "09517945341", href: "tel:+639517945341" },
                { label: "09945995446", href: "tel:+639945995446" },
            ],
            color: "#00a859",
        },
        {
            id: "messenger",
            label: "Messenger",
            logo: "./assets/icons/messenger.svg",
            href: "https://m.me/davaoprintingservices",
            target: "_blank",
            rel: "noopener noreferrer",
            color: "#0f44d7",
        },
    ],
};

export default site;
