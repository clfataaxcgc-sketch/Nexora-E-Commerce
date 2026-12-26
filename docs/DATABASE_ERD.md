# Nexora E-Commerce — Database ERD

The backend uses MongoDB with Mongoose. This diagram summarizes relationships found in the model definitions. Embedded data is shown as embedded fields rather than independent collections.

```mermaid
erDiagram
    USER ||--o| CART : owns
    USER ||--o| WISHLIST : owns
    USER ||--o{ ADDRESS : saves
    USER ||--o{ ORDER : places
    USER ||--o{ REVIEW : writes
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ PRODUCT : creates
    USER ||--o{ COUPON : creates
    PRODUCT ||--o{ REVIEW : receives
    PRODUCT }o--o{ WISHLIST : saved_in
    PRODUCT ||--o{ CART_ITEM : referenced_by
    PRODUCT ||--o{ ORDER_ITEM : referenced_by

    USER {
      ObjectId _id PK
      string name
      string email
      string password
      string role
    }
    PRODUCT {
      ObjectId _id PK
      string name
      string slug
      number price
      number stock
      string category
      string brand
      ObjectId createdBy FK
    }
    CATEGORY {
      ObjectId _id PK
      string name
      string slug
    }
    BRAND {
      ObjectId _id PK
      string name
      string slug
    }
    CART {
      ObjectId _id PK
      ObjectId user FK
      array items_embedded
    }
    WISHLIST {
      ObjectId _id PK
      ObjectId user FK
      array products FK
    }
    ADDRESS {
      ObjectId _id PK
      ObjectId user FK
    }
    ORDER {
      ObjectId _id PK
      ObjectId user FK
      array items_embedded
      object shippingAddress_embedded
      object billingAddress_embedded
    }
    REVIEW {
      ObjectId _id PK
      ObjectId user FK
      ObjectId product FK
    }
    COUPON {
      ObjectId _id PK
      ObjectId createdBy FK
    }
    NOTIFICATION {
      ObjectId _id PK
      ObjectId user FK
    }
```

## Relationship notes

- A user's Cart and Wishlist are unique per user.
- Cart items are embedded subdocuments with Product references, quantity and saved-for-later information.
- Order items and shipping/billing address snapshots are embedded in Order documents. Order items retain Product references and snapshot details such as name, image and price.
- Review references User and Product and has a compound uniqueness constraint for product + user.
- Address, Notification and Coupon reference their owning User where defined; Product.createdBy also references User.
- Category and Brand are separate collections. In the current Product schema, `category` and `brand` are string fields, not ObjectId references to those collections. Therefore no foreign-key line is drawn from Product to Category or Brand.

Models: User, Product, Category, Brand, Cart, Order, Address, Review, Wishlist, Coupon and Notification.

MongoDB references are application-level ObjectId references, not relational database foreign keys. Re-check the model files whenever schemas change.
