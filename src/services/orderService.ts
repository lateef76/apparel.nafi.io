// src/services/orderService.ts
import { 
  collection, 
  doc, 
  writeBatch, 
  serverTimestamp,
  type FirestoreDataConverter,
  type DocumentData,
  type QueryDocumentSnapshot
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { Order, OrderItem } from "../types";

/**
 * Firestore Data Converter for Order
 */
export const orderConverter: FirestoreDataConverter<Order> = {
  toFirestore(order: Order): DocumentData {
    const { id, ...data } = order;
    return data;
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): Order {
    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data
    } as Order;
  }
};

/**
 * Firestore Data Converter for OrderItem
 */
export const orderItemConverter: FirestoreDataConverter<OrderItem> = {
  toFirestore(item: OrderItem): DocumentData {
    const { id, ...data } = item;
    return data;
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): OrderItem {
    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data
    } as OrderItem;
  }
};

/**
 * Atomic transaction to place an order and its associated items.
 */
export const placeOrder = async (
  orderData: Omit<Order, "id" | "created_at">, 
  items: Omit<OrderItem, "id" | "order_id" | "created_at">[]
): Promise<string> => {
  const batch = writeBatch(db);
  const ordersCol = collection(db, "orders").withConverter(orderConverter);
  const orderItemsCol = collection(db, "order_items").withConverter(orderItemConverter);
  
  const orderRef = doc(ordersCol);
  
  // 1. Create Order
  batch.set(orderRef, {
    ...orderData,
    created_at: serverTimestamp(),
  } as any);

  // 2. Create Order Items
  for (const item of items) {
    const itemRef = doc(orderItemsCol);
    batch.set(itemRef, {
      ...item,
      order_id: orderRef.id,
      created_at: new Date().toISOString(),
    } as any);
  }

  // 3. Commit Atomic Batch
  await batch.commit();
  
  return orderData.order_number;
};
