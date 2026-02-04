# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - navigation [ref=e2]:
    - generic [ref=e3]:
      - link "Explore Cambodia" [ref=e4] [cursor=pointer]:
        - /url: /
        - img "Explore Cambodia" [ref=e5]
      - navigation [ref=e6]:
        - link "Destinations" [ref=e7] [cursor=pointer]:
          - /url: /destinations
        - link "Experiences" [ref=e8] [cursor=pointer]:
          - /url: /experiences
        - link "Tours" [ref=e9] [cursor=pointer]:
          - /url: /tours
        - link "Blogs" [ref=e10] [cursor=pointer]:
          - /url: /blogs
      - generic [ref=e11]:
        - link "Wishlist" [ref=e12] [cursor=pointer]:
          - /url: /wishlist
          - img [ref=e13]
        - button "Login" [ref=e15]:
          - img
          - generic [ref=e16]: Login
        - link "Book Now" [ref=e17] [cursor=pointer]:
          - /url: /destinations
  - main [ref=e18]:
    - generic [ref=e20]:
      - generic [ref=e22]: Checkout Error
      - generic [ref=e23]:
        - paragraph [ref=e24]: This booking has already been processed
        - button "Go Back" [ref=e25]
  - region "Notifications (F8)":
    - list
  - button "Open Next.js Dev Tools" [ref=e31] [cursor=pointer]:
    - img [ref=e32]
  - alert [ref=e35]
```