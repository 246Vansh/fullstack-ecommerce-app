// Links open the catalog pre-filtered via the same query params as
// GET /api/products. Slugs must match the categories in the database;
// brand values are brand slugs from GET /api/products/brands ("levis", "hm").
const catalog = (query = {}) => ({ name: "products", query });

// Header Navigation
export const navigation = {
    categories: [
        {
            id: "women",
            name: "Women",

            featured: [
                {
                    // The catalog's default sort is newest first.
                    name: "New Arrivals",
                    to: catalog({ category: "women" }),
                    imageSrc:
                        "https://tailwindcss.com/plus-assets/img/ecommerce-images/mega-menu-category-01.jpg",
                    imageAlt: "New Arrivals",
                },
                {
                    name: "Tops",
                    to: catalog({ subcategory: "women-tops" }),
                    imageSrc:
                        "https://tailwindcss.com/plus-assets/img/ecommerce-images/mega-menu-category-02.jpg",
                    imageAlt: "Tops",
                },
            ],

            sections: [
                {
                    id: "clothing",
                    name: "Clothing",

                    items: [
                        { name: "Tops", to: catalog({ subcategory: "women-tops" }) },
                        { name: "Dresses", to: catalog({ subcategory: "women-dresses" }) },
                        { name: "Jeans", to: catalog({ subcategory: "women-jeans" }) },
                        { name: "Jackets", to: catalog({ subcategory: "women-jackets" }) },
                    ],
                },

                {
                    id: "accessories",
                    name: "Accessories",

                    items: [
                        { name: "Wallets", to: catalog({ subcategory: "accessories-wallets" }) },
                        { name: "Bags", to: catalog({ subcategory: "accessories-bags" }) },
                        { name: "Sunglasses", to: catalog({ subcategory: "accessories-sunglasses" }) },
                        { name: "Belts", to: catalog({ subcategory: "accessories-belts" }) },
                    ],
                },

                {
                    id: "brands",
                    name: "Brands",

                    items: [
                        { name: "Calvin Klein", to: catalog({ category: "women", brand: "calvin-klein" }) },
                        { name: "Zara", to: catalog({ category: "women", brand: "zara" }) },
                        { name: "H&M", to: catalog({ category: "women", brand: "hm" }) },
                        { name: "Levi's", to: catalog({ category: "women", brand: "levis" }) },
                        { name: "Uniqlo", to: catalog({ category: "women", brand: "uniqlo" }) },
                    ],
                },
            ],
        },

        {
            id: "men",
            name: "Men",

            featured: [
                {
                    name: "New Arrivals",
                    to: catalog({ category: "men" }),
                    imageSrc:
                        "https://tailwindcss.com/plus-assets/img/ecommerce-images/product-page-04-detail-product-shot-01.jpg",
                    imageAlt: "New Arrivals",
                },
                {
                    name: "T-Shirts",
                    to: catalog({ subcategory: "men-t-shirts" }),
                    imageSrc:
                        "https://tailwindcss.com/plus-assets/img/ecommerce-images/category-page-02-image-card-06.jpg",
                    imageAlt: "T-Shirts",
                },
            ],

            sections: [
                {
                    id: "clothing",
                    name: "Clothing",

                    items: [
                        { name: "Shirts", to: catalog({ subcategory: "men-shirts" }) },
                        { name: "T-Shirts", to: catalog({ subcategory: "men-t-shirts" }) },
                        { name: "Jeans", to: catalog({ subcategory: "men-jeans" }) },
                        { name: "Jackets", to: catalog({ subcategory: "men-jackets" }) },
                    ],
                },

                {
                    id: "accessories",
                    name: "Accessories",

                    items: [
                        { name: "Caps", to: catalog({ subcategory: "accessories-caps" }) },
                        { name: "Belts", to: catalog({ subcategory: "accessories-belts" }) },
                        { name: "Wallets", to: catalog({ subcategory: "accessories-wallets" }) },
                        { name: "Shoes", to: catalog({ subcategory: "men-shoes" }) },
                    ],
                },

                {
                    id: "brands",
                    name: "Brands",

                    items: [
                        { name: "Nike", to: catalog({ category: "men", brand: "nike" }) },
                        { name: "Adidas", to: catalog({ category: "men", brand: "adidas" }) },
                        { name: "Levi's", to: catalog({ category: "men", brand: "levis" }) },
                        { name: "Zara", to: catalog({ category: "men", brand: "zara" }) },
                        { name: "Tommy Hilfiger", to: catalog({ category: "men", brand: "tommy-hilfiger" }) },
                    ],
                },
            ],
        },
    ],
};


// Footer Navigation
// One column per section, in this order. Every `to` is a named route from
// router/routes.js (tests/footerNavigation.test.js checks this), never a
// path string or "#". A section with no links is not rendered, so pages that
// do not exist yet stay out of the footer. FAQs and Returns (Customer
// Service) get their links in the same change that adds their routes.
// About Us is listed under Customer Service.
// The account pages need sign-in; the router guard sends guests to /login
// and back here afterwards.
export const footerNavigation = [
    {
        id: "shop",
        title: "Shop",
        links: [
            { name: "Women", to: catalog({ category: "women" }) },
            { name: "Men", to: catalog({ category: "men" }) },
            { name: "All Products", to: catalog() },
        ],
    },
    {
        id: "customer-service",
        title: "Customer Service",
        links: [
            { name: "Shipping Policy", to: { name: "shipping" } },
            { name: "Cancellation & Refund Policy", to: { name: "cancellation-refund" } },
            { name: "About Us", to: { name: "about" } },
            { name: "Contact Us", to: { name: "contact" } },
        ],
    },
    {
        id: "account",
        title: "My Account",
        links: [
            { name: "Profile", to: { name: "account" } },
            { name: "Orders", to: { name: "orders" } },
            { name: "Wishlist", to: { name: "wishlist" } },
        ],
    },
    {
        id: "about",
        title: "About",
        links: [
            { name: "Privacy Policy", to: { name: "privacy" } },
            { name: "Terms & Conditions", to: { name: "terms" } },
        ],
    },
];
