import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  workerCategory: string;
  workerDailyCharge: number;
  description: string;
  photos: string[];
  location: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  bookingId: string;
  read: boolean;
  createdAt: string;
}

interface BookingContextType {
  bookings: Booking[];
  notifications: AppNotification[];
  unreadCount: number;
  createBooking: (
    data: Omit<Booking, "id" | "status" | "createdAt">
  ) => Promise<Booking>;
  cancelBooking: (bookingId: string) => Promise<void>;
  getBookingById: (id: string) => Booking | undefined;
  markNotificationsRead: () => void;
  activeBookings: Booking[];
  previousBookings: Booking[];
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

const BOOKINGS_KEY = "@bajrov_bookings";
const COUNTER_KEY = "@bajrov_booking_counter";
const NOTIFICATIONS_KEY = "@bajrov_notifications";

function generateBookingId(counter: number): string {
  return `BJV-${String(counter).padStart(6, "0")}`;
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [counter, setCounter] = useState(1);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const [bRaw, cRaw, nRaw] = await Promise.all([
        AsyncStorage.getItem(BOOKINGS_KEY),
        AsyncStorage.getItem(COUNTER_KEY),
        AsyncStorage.getItem(NOTIFICATIONS_KEY),
      ]);
      if (bRaw) setBookings(JSON.parse(bRaw));
      if (cRaw) setCounter(parseInt(cRaw, 10));
      if (nRaw) setNotifications(JSON.parse(nRaw));
    } catch {
    } finally {
      setLoaded(true);
    }
  }

  const createBooking = useCallback(
    async (data: Omit<Booking, "id" | "status" | "createdAt">): Promise<Booking> => {
      const id = generateBookingId(counter);
      const newBooking: Booking = {
        ...data,
        id,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      const nextCounter = counter + 1;
      const updatedBookings = [newBooking, ...bookings];

      const notification: AppNotification = {
        id: Date.now().toString(),
        title: "Booking Submitted",
        body: `Your booking ${id} for ${data.workerName} has been submitted successfully.`,
        bookingId: id,
        read: false,
        createdAt: new Date().toISOString(),
      };
      const updatedNotifications = [notification, ...notifications];

      setBookings(updatedBookings);
      setCounter(nextCounter);
      setNotifications(updatedNotifications);

      await Promise.all([
        AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(updatedBookings)),
        AsyncStorage.setItem(COUNTER_KEY, String(nextCounter)),
        AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedNotifications)),
      ]);

      return newBooking;
    },
    [bookings, counter, notifications]
  );

  const cancelBooking = useCallback(
    async (bookingId: string): Promise<void> => {
      const updatedBookings = bookings.map((b) =>
        b.id === bookingId && b.status === "pending"
          ? { ...b, status: "cancelled" as BookingStatus }
          : b
      );
      const cancelled = updatedBookings.find((b) => b.id === bookingId);
      const notification: AppNotification = {
        id: Date.now().toString(),
        title: "Booking Cancelled",
        body: `Your booking ${bookingId}${cancelled ? " for " + cancelled.workerName : ""} has been cancelled successfully.`,
        bookingId,
        read: false,
        createdAt: new Date().toISOString(),
      };
      const updatedNotifications = [notification, ...notifications];
      setBookings(updatedBookings);
      setNotifications(updatedNotifications);
      await Promise.all([
        AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(updatedBookings)),
        AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedNotifications)),
      ]);
    },
    [bookings, notifications]
  );

  const getBookingById = useCallback(
    (id: string) => bookings.find((b) => b.id === id),
    [bookings]
  );

  const markNotificationsRead = useCallback(() => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  }, [notifications]);

  const activeBookings = bookings.filter(
    (b) => b.status === "pending" || b.status === "accepted"
  );
  const previousBookings = bookings.filter(
    (b) => b.status === "rejected" || b.status === "cancelled"
  );
  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!loaded) return null;

  return (
    <BookingContext.Provider
      value={{
        bookings,
        notifications,
        unreadCount,
        createBooking,
        cancelBooking,
        getBookingById,
        markNotificationsRead,
        activeBookings,
        previousBookings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBookings must be used within BookingProvider");
  return ctx;
}
