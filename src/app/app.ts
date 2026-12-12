import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { ProductService } from './product.service';
import { Product } from './product.model';
import { Navbar } from './navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Navbar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private productService = inject(ProductService);
  
  products = signal<Product[]>([]);
  searchQuery = signal<string>('');
  
  cartItems = signal<Product[]>(
    JSON.parse(localStorage.getItem('my_cart') || '[]')
  );
  
  isCartOpen = signal<boolean>(false);

  filteredProducts = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    return this.products().filter(item => 
      item.title.toLowerCase().includes(query)
    );
  });

  cartCount = computed(() => this.cartItems().length);
  totalPrice = computed(() => 
    this.cartItems().reduce((sum, item) => sum + item.price, 0)
  );

  constructor() {
    effect(() => {
      localStorage.setItem('my_cart', JSON.stringify(this.cartItems()));
    });
  }

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (data) => this.products.set(data),
      error: (err) => console.error('មានបញ្ហាក្នុងការទាញទិន្នន័យ៖', err)
    });
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  addToCart(product: Product): void {
    this.cartItems.update(items => [...items, product]);
  }

  removeFromCart(index: number): void {
    this.cartItems.update(items => items.filter((_, i) => i !== index));
  }

  toggleCart(): void {
    this.isCartOpen.update(open => !open);
  }
}
