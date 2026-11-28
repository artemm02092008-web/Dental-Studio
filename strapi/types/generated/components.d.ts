import type { Schema, Struct } from '@strapi/strapi';

export interface PriceItem extends Struct.ComponentSchema {
  collectionName: 'components_price_item';
  info: {
    description: '\u0423\u0441\u043B\u0443\u0433\u0430 \u0432\u043D\u0443\u0442\u0440\u0438 \u0440\u0430\u0437\u0434\u0435\u043B\u0430 \u043F\u0440\u0430\u0439\u0441\u0430: \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435, \u043A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439, \u0446\u0435\u043D\u0430, \u0435\u0434\u0438\u043D\u0438\u0446\u0430';
    displayName: '\u041F\u043E\u0437\u0438\u0446\u0438\u044F \u043F\u0440\u0430\u0439\u0441\u0430';
  };
  attributes: {
    note: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 200;
      }>;
    price: Schema.Attribute.BigInteger &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'0'>;
    title: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160;
      }>;
    unit: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 40;
      }>;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'price.item': PriceItem;
    }
  }
}
