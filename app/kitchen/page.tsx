
"use client";

import { useEffect, useState } from "react";

type OrderItem = {
  menuName: string;
  quantity: number;
  size: string;
  noodle: string | null;
  vegetable: string | null;
  note: string | null;
};

type Order = {
  id: number;
  order_number: string;
  table_number: string | null;
  order_type: string;
  customer_name: string | null;
  order_channel: string | null;
  fulfillment_type: string | null;
  delivery_address: string | null;
  status: string;
  created_at: string;
  items: OrderItem[];
};

export default function KitchenPage() {

  const [orders, setOrders] = useState<Order[]>([]);

  // =================================
  // LOAD ORDERS
  // =================================

  const loadOrders = async () => {

    try {

      const response = await fetch("/api/orders", {
        cache: "no-store"
      });

      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setOrders(data);
      }

    } catch (error) {

      console.error("LOAD KITCHEN ERROR", error);

    }

  };

  useEffect(() => {

    loadOrders();

    const timer = setInterval(() => {
      loadOrders();
    }, 3000);

    return () => clearInterval(timer);

  }, []);

  // =================================
  // UPDATE STATUS
  // =================================

  const updateStatus = async (
    orderId: number,
    status: string
  ) => {

    try {

      const response = await fetch("/api/orders", {

        method: "PATCH",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          id: orderId,
          status
        })

      });

      const data = await response.json();

      if (!response.ok) {

        alert(data.error || "เปลี่ยนสถานะไม่สำเร็จ");
        return;

      }

      // API ส่งข้อมูลกลับมาใน data.order
      const updatedStatus = data.order?.status || status;

      setOrders(current =>
        current.map(order =>
          order.id === orderId
            ? { ...order, status: updatedStatus }
            : order
        )
      );

    } catch (error) {

      console.error("UPDATE STATUS ERROR", error);

    }

  };

  // =================================
  // ORDER GROUPS
  // =================================

  const pending = orders.filter(
    order => order.status === "pending"
  );

  const preparing = orders.filter(
    order => order.status === "preparing"
  );

  const completed = orders.filter(
    order => order.status === "completed"
  );

  // =================================
  // DASHBOARD SUMMARY
  // รวมรายการอาหารที่ยังไม่เสร็จ
  // =================================

  const unfinishedOrders = [...pending, ...preparing];

  const menuSummary = unfinishedOrders.reduce(
    (summary, order) => {

      order.items.forEach(item => {

        const key = item.menuName;

        summary[key] =
          (summary[key] || 0) + Number(item.quantity);

      });

      return summary;

    },
    {} as Record<string, number>
  );

  const totalUnfinishedItems =
    Object.values(menuSummary).reduce(
      (sum, qty) => sum + qty,
      0
    );

  // =================================
  // RENDER
  // =================================

  return (

    <main className="min-h-screen bg-gray-100 p-6">

      <h1 className="mb-6 text-4xl font-bold">
        👨‍🍳 Kitchen Display
      </h1>

      {/* ================================= */}
      {/* DASHBOARD */}
      {/* ================================= */}

      <div className="bg-white rounded-2xl p-5 shadow mb-6">

        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

          <h2 className="text-2xl font-bold">
            🍜 รายการอาหารที่ยังไม่เสร็จ
          </h2>

          <div className="text-sm text-gray-500">
            รวมทั้งหมด {totalUnfinishedItems} รายการ
          </div>

        </div>

        {Object.keys(menuSummary).length === 0 ? (

          <p className="text-gray-400">
            ไม่มีรายการอาหารค้าง
          </p>

        ) : (

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">

            {Object.entries(menuSummary)
              .sort((a, b) => b[1] - a[1])
              .map(([name, qty]) => (

                <div
                  key={name}
                  className="bg-orange-50 border border-orange-100 rounded-xl p-4"
                >

                  <div className="font-bold text-gray-800">
                    {name}
                  </div>

                  <div className="text-3xl font-bold text-orange-600 mt-2">
                    x{qty}
                  </div>

                </div>

              ))}

          </div>

        )}

      </div>

      {/* ================================= */}
      {/* KITCHEN COLUMNS */}
      {/* ================================= */}

      <div className="grid gap-5 lg:grid-cols-3">

        <KitchenColumn
          title="🔴 รอทำ"
          count={pending.length}
          orders={pending}
          buttonText="🔥 รับทำ"
          nextStatus="preparing"
          updateStatus={updateStatus}
        />

        <KitchenColumn
          title="🟡 กำลังทำ"
          count={preparing.length}
          orders={preparing}
          buttonText="✅ เสร็จแล้ว"
          nextStatus="completed"
          updateStatus={updateStatus}
        />

        <KitchenColumn
          title="🟢 เสร็จแล้ว"
          count={completed.length}
          orders={completed}
          updateStatus={updateStatus}
        />

      </div>

    </main>

  );

}

// =================================
// KITCHEN COLUMN
// =================================

function KitchenColumn({

  title,
  count,
  orders,
  buttonText,
  nextStatus,
  updateStatus

}: any) {

  return (

    <section>

      <h2 className="mb-4 text-2xl font-bold">
        {title} ({count})
      </h2>

      <div className="space-y-4">

        {orders.map((order: Order) => (

          <div
            key={order.id}
            className="rounded-2xl bg-white p-5 shadow"
          >

            {/* ORDER NUMBER */}

            <div className="text-2xl font-bold">
              {order.order_number}
            </div>

            {/* CUSTOMER */}

            <div className="mt-2 space-y-1 text-gray-600">

              {order.order_type === "dine_in" ? (

                <div className="font-bold text-gray-800">
                  🍽️ โต๊ะ {order.table_number || "-"}
                </div>

              ) : (

                <>
                  <div className="font-bold text-gray-800">
                    👤 {order.customer_name || "ไม่ระบุชื่อลูกค้า"}
                  </div>

                  <div>
                    🛒 {order.order_channel || "ไม่ระบุช่องทาง"}
                  </div>

                  <div>
                    {order.fulfillment_type === "delivery"
                      ? "🚚 จัดส่ง"
                      : "🛍️ รับเอง"}
                  </div>

                  {order.delivery_address && (
                    <div className="text-sm text-blue-600">
                      📍 {order.delivery_address}
                    </div>
                  )}

                </>

              )}

            </div>

            {/* FOOD ITEMS */}

            <div className="mt-4 space-y-3">

              {order.items.map((item, index) => (

                <div
                  key={index}
                  className="rounded-xl bg-gray-50 p-3"
                >

                  <div className="flex justify-between font-bold">

                    <span>
                      {item.menuName}
                    </span>

                    <span>
                      x{item.quantity}
                    </span>

                  </div>

                  <div className="text-gray-600 text-sm mt-1">

                    {item.size === "normal"
                      ? "ธรรมดา"
                      : "พิเศษ"}

                    {item.noodle && ` • ${item.noodle}`}

                    {item.vegetable && ` • ${item.vegetable}`}

                  </div>

                  {item.note && (

                    <div className="font-bold text-red-500 mt-2">
                      ⚠️ {item.note}
                    </div>

                  )}

                </div>

              ))}

            </div>

            {/* ACTION BUTTON */}

            {buttonText && (

              <button
                onClick={() =>
                  updateStatus(order.id, nextStatus)
                }
                className="mt-5 w-full rounded-xl bg-black py-4 text-xl font-bold text-white hover:bg-gray-800"
              >
                {buttonText}
              </button>

            )}

            {/* CREATED TIME */}

            <div className="mt-3 text-sm text-gray-400">
              {new Date(order.created_at).toLocaleString("th-TH")}
            </div>

          </div>

        ))}

        {orders.length === 0 && (

          <div className="rounded-xl bg-white p-5 text-center text-gray-400">
            ไม่มีออเดอร์
          </div>

        )}

      </div>

    </section>

  );

}
