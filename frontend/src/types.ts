// Response shapes returned by the backend services. Field names are camelCase
// because ASP.NET Core, Spring Boot (Jackson), and FastAPI (with camelCase
// aliases) all serialize that way.

export interface Order {
  id: string;
  customerName: string;
  totalAmount: number;
  status: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
  placedAt: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'Admin' | 'Customer' | 'Support';
}

export interface Notification {
  id: string;
  orderId: string;
  message: string;
  channel: 'email' | 'sms';
  sentAt: string;
}

export interface CreateOrderRequest {
  customerName: string;
  totalAmount: number;
}
