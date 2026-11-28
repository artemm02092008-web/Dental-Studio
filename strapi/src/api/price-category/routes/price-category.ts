// src/api/price-category/routes/price-category.ts
// Контроллер и сервис создаются Strapi автоматически, поэтому здесь только маршруты.
export default {
  routes: [
    {
      method: "GET",
      path: "/price-categories",
      handler: "price-category.find",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/price-categories/:id",
      handler: "price-category.findOne",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/price-categories",
      handler: "price-category.create",
    },
    {
      method: "PUT",
      path: "/price-categories/:id",
      handler: "price-category.update",
    },
    {
      method: "DELETE",
      path: "/price-categories/:id",
      handler: "price-category.delete",
    },
  ],
};
