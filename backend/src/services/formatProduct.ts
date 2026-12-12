// services/product.service.ts

export function formatProduct(product: any) {
    const { gallery, ...rest } = product;

    const images = gallery
        ? [gallery.photo1, gallery.photo2, gallery.photo3, gallery.photo4].filter(Boolean)
        : [product.heroImage];

    return {
        ...rest,
        packagePrice: product.packagePrice.toNumber(),
        offerPrice: product.offerPrice ? product.offerPrice.toNumber() : null,
        images,
    };
}