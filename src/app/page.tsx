"use client";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import CustomCheckBox from "./CustomCheckBox";
import { useState, useEffect, ChangeEvent } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Modal({
    isOpen,
    onClose,
    children,
}: {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
}) {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-[rgba(0,0,0,0.5)] flex items-center justify-center z-50"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-xl p-6 max-w-md w-full mx-6"
                onClick={(e) => e.stopPropagation()}
            >
                {children}
            </div>
        </div>
    );
}

interface Shop {
    id: string;
    name: string;
    balance: number;
    enabled: boolean;
}

interface Operation {
    id: string;
    shopId: string;
    amount: number;
    comment: string;
    date: string;
    time: string;
}

export default function Home() {
    const [isModal1Open, setIsModal1Open] = useState<{
        open: boolean;
        shopId?: string;
    }>({ open: false });
    const [isModal2Open, setIsModal2Open] = useState<{
        open: boolean;
        shopId?: string;
    }>({ open: false });
    const [isModal3Open, setIsModal3Open] = useState<{
        open: boolean;
        shopId?: string;
    }>({ open: false });
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<{
        open: boolean;
        shopId?: string;
    }>({ open: false });
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [shops, setShops] = useState<Shop[]>([]);
    const [operations, setOperations] = useState<Operation[]>([]);
    const [newShopName, setNewShopName] = useState<string>("");
    const [addAmount, setAddAmount] = useState<string>("");
    const [comment, setComment] = useState<string>("");
    const [showGeneralInfo, setShowGeneralInfo] = useState<boolean>(true);
    const [showShopOperations, setShowShopOperations] = useState<boolean>(true);
    const [showShopEditing, setShowShopEditing] = useState<boolean>(true);
    const [expandedShops, setExpandedShops] = useState<{
        [key: string]: boolean;
    }>({});

    const API_BASE_URL = "https://deploy.fia.li:3887";

    useEffect(() => {
        toast.info(
            "Доброго времени суток, Андрей! Будьте всегда здоровы и счастливы. Ваш всегда благодарный племяш❤️",
            {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            }
        );
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [shopsResponse, operationsResponse] = await Promise.all([
                    fetch(`${API_BASE_URL}/shops`),
                    fetch(`${API_BASE_URL}/operations`),
                ]);

                if (!shopsResponse.ok) {
                    throw new Error("Ошибка при загрузке магазинов");
                }
                if (!operationsResponse.ok) {
                    throw new Error("Ошибка при загрузке операций");
                }

                const shopsData = await shopsResponse.json();
                const operationsData = await operationsResponse.json();

                setShops(shopsData);
                setOperations(operationsData);
            } catch (error: unknown) {
                const errorMessage =
                    error instanceof Error
                        ? error.message
                        : "Неизвестная ошибка";
                toast.error(`Ошибка загрузки данных: ${errorMessage}`, {
                    position: "bottom-center",
                    autoClose: 3000,
                    theme: "light",
                });
            }
        };
        fetchData();
    }, []);

    const generateUUID = () => {
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === "x" ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    };

    const toggleShop = async (shopId: string) => {
        try {
            const shop = shops.find((s) => s.id === shopId);
            if (!shop) return;

            const response = await fetch(`${API_BASE_URL}/shops/${shopId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...shop, enabled: !shop.enabled }),
            });

            if (!response.ok) {
                throw new Error("Ошибка при обновлении статуса магазина");
            }

            const updatedShop = await response.json();
            setShops((prev) =>
                prev.map((s) => (s.id === shopId ? updatedShop : s))
            );
            toast.success(
                `Магазин ${updatedShop.enabled ? "включен" : "выключен"}`,
                {
                    position: "bottom-center",
                    autoClose: 3000,
                    theme: "light",
                }
            );
        } catch (error: unknown) {
            const errorMessage =
                error instanceof Error ? error.message : "Неизвестная ошибка";
            toast.error(`Ошибка: ${errorMessage}`, {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        }
    };

    const deleteShop = async (shopId: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}/shops/${shopId}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Ошибка при удалении магазина");
            }

            setShops((prev) => prev.filter((shop) => shop.id !== shopId));
            setOperations((prev) => prev.filter((op) => op.shopId !== shopId));
            setIsDeleteModalOpen({ open: false });
            toast.success("Магазин успешно удален", {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        } catch (error: unknown) {
            const errorMessage =
                error instanceof Error ? error.message : "Неизвестная ошибка";
            toast.error(`Ошибка: ${errorMessage}`, {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        }
    };

    const renameShop = async (shopId: string) => {
        if (!newShopName.trim()) {
            toast.error("Введите название магазина", {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
            return;
        }

        try {
            const shop = shops.find((s) => s.id === shopId);
            if (!shop) return;

            const response = await fetch(`${API_BASE_URL}/shops/${shopId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...shop, name: newShopName }),
            });

            if (!response.ok) {
                throw new Error("Ошибка при переименовании магазина");
            }

            const updatedShop = await response.json();
            setShops((prev) =>
                prev.map((s) => (s.id === shopId ? updatedShop : s))
            );
            setNewShopName("");
            setIsModal1Open({ open: false });
            toast.success("Название магазина успешно изменено", {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        } catch (error: unknown) {
            const errorMessage =
                error instanceof Error ? error.message : "Неизвестная ошибка";
            toast.error(`Ошибка: ${errorMessage}`, {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        }
    };

    const updateBalance = async (shopId: string, isIncome: boolean = false) => {
        const amount = parseFloat(addAmount);
        if (isNaN(amount) || amount <= 0) {
            toast.error("Ошибка: Введите корректную сумму", {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
            return;
        }

        const finalAmount = isIncome ? amount : -amount;

        try {
            const newOperation: Operation = {
                id: generateUUID(),
                shopId,
                amount: finalAmount,
                comment: comment || "Без комментария",
                date: selectedDate.toISOString().split("T")[0],
                time: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            };

            const response = await fetch(`${API_BASE_URL}/operations`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newOperation),
            });

            if (!response.ok) {
                throw new Error("Ошибка при добавлении операции");
            }

            const { operation, updatedBalance } = await response.json();
            setShops((prev) =>
                prev.map((shop) =>
                    shop.id === shopId
                        ? { ...shop, balance: updatedBalance }
                        : shop
                )
            );
            setOperations((prev) => [...prev, operation]);

            toast.success(
                isIncome
                    ? "Приход успешно добавлен"
                    : "Расход успешно добавлен",
                {
                    position: "bottom-center",
                    autoClose: 3000,
                    theme: "light",
                }
            );

            setAddAmount("");
            setComment("");
            if (isIncome) {
                setIsModal3Open({ open: false });
            } else {
                setIsModal2Open({ open: false });
            }
        } catch (error: unknown) {
            const errorMessage =
                error instanceof Error ? error.message : "Неизвестная ошибка";
            toast.error(`Ошибка: ${errorMessage}`, {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        }
    };

    const addShop = async () => {
        const newShop: Shop = {
            id: generateUUID(),
            name: `Магазин ${shops.length + 1}`,
            balance: 0,
            enabled: true,
        };

        try {
            const response = await fetch(`${API_BASE_URL}/shops`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newShop),
            });

            if (!response.ok) {
                throw new Error("Ошибка при добавлении магазина");
            }

            const savedShop = await response.json();
            setShops((prev) => [...prev, savedShop]);
            toast.success("Магазин успешно добавлен", {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        } catch (error: unknown) {
            const errorMessage =
                error instanceof Error ? error.message : "Неизвестная ошибка";
            toast.error(`Ошибка: ${errorMessage}`, {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        }
    };

    /* const exportData = async () => {
        try {
            const [shopsResponse, operationsResponse] = await Promise.all([
                fetch(`${API_BASE_URL}/shops`),
                fetch(`${API_BASE_URL}/operations`),
            ]);

            if (!shopsResponse.ok || !operationsResponse.ok) {
                throw new Error("Ошибка при экспорте данных");
            }

            const shopsData = await shopsResponse.json();
            const operationsData = await operationsResponse.json();
            const data = { shops: shopsData, operations: operationsData };

            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const today = new Date().toISOString().split("T")[0];
            const link = document.createElement("a");
            link.href = url;
            link.download = `shop-data-${today}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            toast.success("Данные успешно экспортированы", {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        } catch (error: unknown) {
            const errorMessage =
                error instanceof Error ? error.message : "Неизвестная ошибка";
            toast.error(`Ошибка при экспорте: ${errorMessage}`, {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
        }
    };

    const importData = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) {
            toast.error("Файл не выбран", {
                position: "bottom-center",
                autoClose: 3000,
                theme: "light",
            });
            return;
        }

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = JSON.parse(e.target?.result as string);
                // Validate JSON structure
                if (
                    !data.shops ||
                    !Array.isArray(data.shops) ||
                    !data.operations ||
                    !Array.isArray(data.operations)
                ) {
                    throw new Error(
                        "Неверная структура JSON: отсутствуют shops или operations"
                    );
                }

                // Validate shops
                const validShops = data.shops.every(
                    (shop: any) =>
                        typeof shop.id === "string" &&
                        typeof shop.name === "string" &&
                        typeof shop.balance === "number" &&
                        typeof shop.enabled === "boolean"
                );
                if (!validShops) {
                    throw new Error("Неверный формат данных для shops");
                }

                // Validate operations
                const validOperations = data.operations.every(
                    (op: any) =>
                        typeof op.id === "string" &&
                        typeof op.shopId === "string" &&
                        typeof op.amount === "number" &&
                        typeof op.comment === "string" &&
                        typeof op.date === "string" &&
                        typeof op.time === "string"
                );
                if (!validOperations) {
                    throw new Error("Неверный формат данных для operations");
                }

                // Validate referential integrity
                const shopIds = new Set(
                    data.shops.map((shop: Shop) => shop.id)
                );
                const validShopIds = data.operations.every((op: Operation) =>
                    shopIds.has(op.shopId)
                );
                if (!validShopIds) {
                    throw new Error(
                        "Некоторые operations ссылаются на несуществующие shops"
                    );
                }

                // Send data to backend
                const response = await fetch(`${API_BASE_URL}/import`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(
                        errorData.message || "Ошибка при импорте данных"
                    );
                }

                // Refresh data
                const [shopsResponse, operationsResponse] = await Promise.all([
                    fetch(`${API_BASE_URL}/shops`),
                    fetch(`${API_BASE_URL}/operations`),
                ]);

                if (!shopsResponse.ok || !operationsResponse.ok) {
                    throw new Error(
                        "Ошибка при обновлении данных после импорта"
                    );
                }

                const shopsData = await shopsResponse.json();
                const operationsData = await operationsResponse.json();

                setShops(shopsData);
                setOperations(operationsData);
                toast.success("Данные успешно импортированы", {
                    position: "bottom-center",
                    autoClose: 3000,
                    theme: "light",
                });
            } catch (error: unknown) {
                const errorMessage =
                    error instanceof Error
                        ? error.message
                        : "Неверный формат файла";
                toast.error(`Ошибка при импорте: ${errorMessage}`, {
                    position: "bottom-center",
                    autoClose: 3000,
                    theme: "light",
                });
            }
            // Reset file input
            event.target.value = "";
        };
        reader.readAsText(file);
    }; */

    const toggleShopExpansion = (shopId: string) => {
        setExpandedShops((prev) => ({
            ...prev,
            [shopId]: !prev[shopId],
        }));
    };

    const getOperationsForShopAndDate = (shopId: string, date: Date) => {
        const dateString = date.toISOString().split("T")[0];
        return operations.filter(
            (op) => op.shopId === shopId && op.date === dateString
        );
    };

    const totalBalance = shops
        .filter((shop) => shop.enabled)
        .reduce((sum, shop) => sum + shop.balance, 0);
    const getHistoryTitle = (date: Date) => {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);

        const selectedDateStr = date.toISOString().split("T")[0];
        const todayStr = today.toISOString().split("T")[0];
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        if (selectedDateStr === todayStr) {
            return "История операций за сегодня";
        } else if (selectedDateStr === yesterdayStr) {
            return "История операций за вчера";
        } else {
            const [year, month, day] = selectedDateStr.split("-");
            return `История операций за ${day}/${month}/${year}`;
        }
    };

    function getAmountColorClass(amount: number) {
        if (amount > 0) {
            return "text-green-500";
        } else if (amount < 0) {
            return "text-red-500";
        } else {
            return "text-gray-500";
        }
    }

    const getGridColsClass = () => {
        if (shops.length === 1) {
            return "grid-cols-1";
        } else if (shops.length === 2) {
            return "sm:grid-cols-2 grid-cols-1";
        } else if (shops.length === 3) {
            return "md:grid-cols-3 sm:grid-cols-2 grid-cols-1";
        } else {
            return "lg:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1";
        }
    };

    return (
        <>
            <ToastContainer
                position="bottom-center"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
            <Modal
                isOpen={isModal1Open.open}
                onClose={() => setIsModal1Open({ open: false })}
            >
                <h2 className="font-bold text-lg mb-2">
                    Редактирование названия точки
                </h2>
                <p className="text-sm opacity-70 mb-4">
                    Введите новое название для точки
                </p>
                <div className="mb-4">
                    <label htmlFor="" className="block font-bold mb-2">
                        Название
                    </label>
                    <input
                        type="text"
                        className="w-full border border-gray-200 rounded-md p-2 bg-gray-50 appearance-none"
                        placeholder="Название"
                        value={newShopName}
                        onChange={(e) => setNewShopName(e.target.value)}
                    />
                </div>
                <div className="flex justify-end gap-2">
                    <button
                        className="border border-gray-200 px-4 py-2 rounded-md cursor-pointer"
                        onClick={() => setIsModal1Open({ open: false })}
                    >
                        Отменить
                    </button>
                    <button
                        className="bg-black text-white px-4 py-2 rounded-md cursor-pointer"
                        onClick={() =>
                            isModal1Open.shopId &&
                            renameShop(isModal1Open.shopId)
                        }
                    >
                        Сохранить
                    </button>
                </div>
            </Modal>
            <Modal
                isOpen={isModal2Open.open}
                onClose={() => setIsModal2Open({ open: false })}
            >
                <h2 className="font-bold text-lg mb-2">
                    Редактирование расхода
                </h2>
                <p className="text-sm opacity-70 mb-2">Введите сумму расхода</p>
                <div className="text-center">
                    Текущая сумма:{" "}
                    <span className="font-bold">
                        {isModal2Open.shopId
                            ? shops.find((s) => s.id === isModal2Open.shopId)
                                  ?.balance || 0
                            : 0}{" "}
                        Р
                    </span>
                </div>
                K
                <div className="mb-2">
                    <label htmlFor="" className="block font-bold mb-2">
                        Добавить
                    </label>
                    <input
                        type="number"
                        className="w-full border border-gray-200 rounded-md p-2 bg-gray-50"
                        placeholder="0"
                        value={addAmount}
                        onChange={(e) => setAddAmount(e.target.value)}
                    />
                </div>
                <div className="mb-2">
                    <label htmlFor="" className="block font-bold mb-2">
                        Добавьте комментарий
                    </label>
                    <textarea
                        className="w-full border border-gray-200 rounded-md p-2 bg-gray-50 resize-none appearance-none"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </div>
                <div className="flex justify-end gap-2">
                    <button
                        className="border border-gray-200 px-4 py-2 rounded-md cursor-pointer"
                        onClick={() => setIsModal2Open({ open: false })}
                    >
                        Отменить
                    </button>
                    <button
                        className="bg-black text-white px-4 py-2 rounded-md cursor-pointer"
                        onClick={() =>
                            isModal2Open.shopId &&
                            updateBalance(isModal2Open.shopId)
                        }
                    >
                        Сохранить
                    </button>
                </div>
            </Modal>
            <Modal
                isOpen={isModal3Open.open}
                onClose={() => setIsModal3Open({ open: false })}
            >
                <h2 className="font-bold text-lg mb-2">
                    Редактирование прихода
                </h2>
                <p className="text-sm opacity-70 mb-2">Введите сумму прихода</p>
                <div className="text-center">
                    Текущая сумма:{" "}
                    <span className="font-bold">
                        {isModal3Open.shopId
                            ? shops.find((s) => s.id === isModal3Open.shopId)
                                  ?.balance || 0
                            : 0}{" "}
                        Р
                    </span>
                </div>
                <div className="mb-2">
                    <label htmlFor="" className="block font-bold mb-2">
                        Добавить
                    </label>
                    <input
                        type="number"
                        className="w-full border border-gray-200 rounded-md p-2 bg-gray-50"
                        placeholder="0"
                        value={addAmount}
                        onChange={(e) => setAddAmount(e.target.value)}
                    />
                </div>
                <div className="mb-2">
                    <label htmlFor="" className="block font-bold mb-2">
                        Добавьте комментарий
                    </label>
                    <textarea
                        className="w-full border border-gray-200 rounded-md p-2 bg-gray-50 resize-none appearance-none"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </div>
                <div className="flex justify-end gap-2">
                    <button
                        className="border border-gray-200 px-4 py-2 rounded-md cursor-pointer"
                        onClick={() => setIsModal3Open({ open: false })}
                    >
                        Отменить
                    </button>
                    <button
                        className="bg-black text-white px-4 py-2 rounded-md cursor-pointer"
                        onClick={() =>
                            isModal3Open.shopId &&
                            updateBalance(isModal3Open.shopId, true)
                        }
                    >
                        Сохранить
                    </button>
                </div>
            </Modal>
            <Modal
                isOpen={isDeleteModalOpen.open}
                onClose={() => setIsDeleteModalOpen({ open: false })}
            >
                <h2 className="font-semibold text-lg text-center">
                    Уверены, что хотите удалить?
                </h2>
                <div className="flex justify-center gap-2 mt-6">
                    <button
                        className="border border-gray-200 px-4 py-2 rounded-md cursor-pointer"
                        onClick={() => setIsDeleteModalOpen({ open: false })}
                    >
                        Отменить
                    </button>
                    <button
                        className="bg-black text-white px-4 py-2 rounded-md cursor-pointer"
                        onClick={() =>
                            isDeleteModalOpen.shopId &&
                            deleteShop(isDeleteModalOpen.shopId)
                        }
                    >
                        Удалить
                    </button>
                </div>
            </Modal>
            <div className="max-w-[1280px] mx-auto px-4">
                <div className="text-center my-5">
                    <h1 className="text-2xl font-black">
                        Система управления точками
                    </h1>
                    <p className="opacity-70">
                        Управление финансовыми операциями и информацией о точках
                    </p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
                    <p className="mb-4">Управление отображением блоков</p>
                    <div className="flex gap-2 flex-col md:flex-row">
                        <div className="flex items-center gap-2">
                            <CustomCheckBox
                                checked={showGeneralInfo}
                                onClick={() =>
                                    setShowGeneralInfo((prev) => !prev)
                                }
                            />
                            <span className="font-medium">
                                Общая информация
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CustomCheckBox
                                checked={showShopOperations}
                                onClick={() =>
                                    setShowShopOperations((prev) => !prev)
                                }
                            />
                            <span className="font-medium">
                                Работа с точками
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CustomCheckBox
                                checked={showShopEditing}
                                onClick={() =>
                                    setShowShopEditing((prev) => !prev)
                                }
                            />
                            <span className="font-medium">
                                Редактирование точек
                            </span>
                        </div>
                    </div>
                </div>
                {showGeneralInfo && (
                    <div className="w-full bg-white border border-gray-200 rounded-xl mb-4">
                        <p className="px-4 py-3">Общая информация по точкам</p>
                        <div className="text-lg font-bold p-4 bg-gray-50">
                            Остаток по всем точкам:{" "}
                            <span className={getAmountColorClass(totalBalance)}>
                                {totalBalance} Р
                            </span>
                        </div>
                        <div className="py-2">
                            {shops.length > 0 && (
                                <>
                                    <div className="md:hidden">
                                        <div className="flex justify-between font-bold border-b border-gray-200 py-2 px-4 gap-2">
                                            <span>Название</span>
                                            <span>Остаток</span>
                                        </div>
                                        {shops.map((shop, index) => (
                                            <div
                                                key={shop.id}
                                                className={`flex justify-between py-2 px-4 gap-2 ${
                                                    index !== shops.length - 1
                                                        ? "border-b border-gray-200"
                                                        : ""
                                                }`}
                                            >
                                                <span>{shop.name}</span>
                                                {shop.enabled ? (
                                                    <span
                                                        className={getAmountColorClass(
                                                            shop.balance
                                                        )}
                                                    >
                                                        {shop.balance} Р
                                                    </span>
                                                ) : (
                                                    <>
                                                        <div className="flex-1">
                                                            <span className="bg-red-50 text-red-500 px-2 py-1 rounded-full text-xs">
                                                                Выключен
                                                            </span>
                                                        </div>
                                                        <span className="text-red-500">
                                                            Выключен
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <div
                                        className={`hidden md:grid ${getGridColsClass()} w-full`}
                                    >
                                        {(() => {
                                            const maxCols = Math.min(
                                                shops.length,
                                                4
                                            );
                                            const col1 = shops.slice(
                                                0,
                                                Math.ceil(
                                                    shops.length / maxCols
                                                )
                                            );
                                            const col2 = shops.slice(
                                                Math.ceil(
                                                    shops.length / maxCols
                                                ),
                                                Math.ceil(
                                                    (shops.length * 2) / maxCols
                                                )
                                            );
                                            const col3 = shops.slice(
                                                Math.ceil(
                                                    (shops.length * 2) / maxCols
                                                ),
                                                Math.ceil(
                                                    (shops.length * 3) / maxCols
                                                )
                                            );
                                            const col4 = shops.slice(
                                                Math.ceil(
                                                    (shops.length * 3) / maxCols
                                                )
                                            );
                                            const maxRows = Math.max(
                                                col1.length,
                                                col2.length,
                                                col3.length,
                                                col4.length
                                            );

                                            return (
                                                <>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex justify-between font-bold border-b border-gray-200 py-2 px-4 gap-2">
                                                            <span>
                                                                Название
                                                            </span>
                                                            <span>Остаток</span>
                                                        </div>
                                                        {Array.from({
                                                            length: maxRows,
                                                        }).map((_, index) => {
                                                            const shopsInRow = [
                                                                col1[index],
                                                                col2[index],
                                                                col3[index],
                                                                col4[index],
                                                            ].filter(
                                                                Boolean
                                                            ).length;
                                                            const hasShop =
                                                                shopsInRow > 0;
                                                            const isLastRow =
                                                                index ===
                                                                maxRows - 1;
                                                            return (
                                                                <div
                                                                    key={`col1-${index}`}
                                                                    className={`flex justify-between py-2 px-4 gap-2 ${
                                                                        hasShop &&
                                                                        !isLastRow
                                                                            ? "border-b border-gray-200"
                                                                            : ""
                                                                    }`}
                                                                >
                                                                    {col1[
                                                                        index
                                                                    ] ? (
                                                                        <>
                                                                            <span>
                                                                                {
                                                                                    col1[
                                                                                        index
                                                                                    ]
                                                                                        .name
                                                                                }
                                                                            </span>
                                                                            {col1[
                                                                                index
                                                                            ]
                                                                                .enabled ? (
                                                                                <span
                                                                                    className={getAmountColorClass(
                                                                                        col1[
                                                                                            index
                                                                                        ]
                                                                                            .balance
                                                                                    )}
                                                                                >
                                                                                    {
                                                                                        col1[
                                                                                            index
                                                                                        ]
                                                                                            .balance
                                                                                    }{" "}
                                                                                    Р
                                                                                </span>
                                                                            ) : (
                                                                                <>
                                                                                    <div className="flex-1">
                                                                                        <span className="bg-red-50 text-red-500 px-2 py-1 rounded-full text-xs">
                                                                                            Выключен
                                                                                        </span>
                                                                                    </div>
                                                                                    <span className="text-red-500">
                                                                                        Выключен
                                                                                    </span>
                                                                                </>
                                                                            )}
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <span></span>
                                                                            <span></span>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                    {shops.length > 1 && (
                                                        <div className="min-w-0 flex-1 sm:block hidden">
                                                            <div className="flex justify-between font-bold border-b border-gray-200 py-2 px-3 gap-2">
                                                                <span>
                                                                    Название
                                                                </span>
                                                                <span>
                                                                    Остаток
                                                                </span>
                                                            </div>
                                                            {Array.from({
                                                                length: maxRows,
                                                            }).map(
                                                                (_, index) => {
                                                                    const shopsInRow =
                                                                        [
                                                                            col1[
                                                                                index
                                                                            ],
                                                                            col2[
                                                                                index
                                                                            ],
                                                                            col3[
                                                                                index
                                                                            ],
                                                                            col4[
                                                                                index
                                                                            ],
                                                                        ].filter(
                                                                            Boolean
                                                                        ).length;
                                                                    const hasShop =
                                                                        shopsInRow >
                                                                        0;
                                                                    const isLastRow =
                                                                        index ===
                                                                        maxRows -
                                                                            1;
                                                                    return (
                                                                        <div
                                                                            key={`col2-${index}`}
                                                                            className={`flex justify-between py-2 px-3 gap-2 ${
                                                                                hasShop &&
                                                                                !isLastRow
                                                                                    ? "border-b border-gray-200"
                                                                                    : ""
                                                                            }`}
                                                                        >
                                                                            {col2[
                                                                                index
                                                                            ] ? (
                                                                                <>
                                                                                    <span>
                                                                                        {
                                                                                            col2[
                                                                                                index
                                                                                            ]
                                                                                                .name
                                                                                        }
                                                                                    </span>
                                                                                    {col2[
                                                                                        index
                                                                                    ]
                                                                                        .enabled ? (
                                                                                        <span
                                                                                            className={getAmountColorClass(
                                                                                                col2[
                                                                                                    index
                                                                                                ]
                                                                                                    .balance
                                                                                            )}
                                                                                        >
                                                                                            {
                                                                                                col2[
                                                                                                    index
                                                                                                ]
                                                                                                    .balance
                                                                                            }{" "}
                                                                                            Р
                                                                                        </span>
                                                                                    ) : (
                                                                                        <>
                                                                                            <div className="flex-1">
                                                                                                <span className="bg-red-50 text-red-500 px-2 py-1 rounded-full text-xs">
                                                                                                    Выключен
                                                                                                </span>
                                                                                            </div>
                                                                                            <span className="text-red-500">
                                                                                                Выключен
                                                                                            </span>
                                                                                        </>
                                                                                    )}
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <span></span>
                                                                                    <span></span>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                }
                                                            )}
                                                        </div>
                                                    )}
                                                    {shops.length > 2 && (
                                                        <div className="min-w-0 flex-1 md:block hidden">
                                                            <div className="flex justify-between font-bold border-b border-gray-200 py-2 px-3 gap-2">
                                                                <span>
                                                                    Название
                                                                </span>
                                                                <span>
                                                                    Остаток
                                                                </span>
                                                            </div>
                                                            {Array.from({
                                                                length: maxRows,
                                                            }).map(
                                                                (_, index) => {
                                                                    const shopsInRow =
                                                                        [
                                                                            col1[
                                                                                index
                                                                            ],
                                                                            col2[
                                                                                index
                                                                            ],
                                                                            col3[
                                                                                index
                                                                            ],
                                                                            col4[
                                                                                index
                                                                            ],
                                                                        ].filter(
                                                                            Boolean
                                                                        ).length;
                                                                    const hasShop =
                                                                        shopsInRow >
                                                                        0;
                                                                    const isLastRow =
                                                                        index ===
                                                                        maxRows -
                                                                            1;
                                                                    return (
                                                                        <div
                                                                            key={`col3-${index}`}
                                                                            className={`flex justify-between py-2 px-3 gap-2 ${
                                                                                hasShop &&
                                                                                !isLastRow
                                                                                    ? "border-b border-gray-200"
                                                                                    : ""
                                                                            }`}
                                                                        >
                                                                            {col3[
                                                                                index
                                                                            ] ? (
                                                                                <>
                                                                                    <span>
                                                                                        {
                                                                                            col3[
                                                                                                index
                                                                                            ]
                                                                                                .name
                                                                                        }
                                                                                    </span>
                                                                                    {col3[
                                                                                        index
                                                                                    ]
                                                                                        .enabled ? (
                                                                                        <span
                                                                                            className={getAmountColorClass(
                                                                                                col3[
                                                                                                    index
                                                                                                ]
                                                                                                    .balance
                                                                                            )}
                                                                                        >
                                                                                            {
                                                                                                col3[
                                                                                                    index
                                                                                                ]
                                                                                                    .balance
                                                                                            }{" "}
                                                                                            Р
                                                                                        </span>
                                                                                    ) : (
                                                                                        <>
                                                                                            <div className="flex-1">
                                                                                                <span className="bg-red-50 text-red-500 px-2 py-1 rounded-full text-xs">
                                                                                                    Выключен
                                                                                                </span>
                                                                                            </div>
                                                                                            <span className="text-red-500">
                                                                                                Выключен
                                                                                            </span>
                                                                                        </>
                                                                                    )}
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <span></span>
                                                                                    <span></span>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                }
                                                            )}
                                                        </div>
                                                    )}
                                                    {shops.length > 3 && (
                                                        <div className="min-w-0 flex-1 lg:block hidden">
                                                            <div className="flex justify-between font-bold border-b border-gray-200 py-2 px-3 gap-2">
                                                                <span>
                                                                    Название
                                                                </span>
                                                                <span>
                                                                    Остаток
                                                                </span>
                                                            </div>
                                                            {Array.from({
                                                                length: maxRows,
                                                            }).map(
                                                                (_, index) => {
                                                                    const shopsInRow =
                                                                        [
                                                                            col1[
                                                                                index
                                                                            ],
                                                                            col2[
                                                                                index
                                                                            ],
                                                                            col3[
                                                                                index
                                                                            ],
                                                                            col4[
                                                                                index
                                                                            ],
                                                                        ].filter(
                                                                            Boolean
                                                                        ).length;
                                                                    const hasShop =
                                                                        shopsInRow >
                                                                        0;
                                                                    const isLastRow =
                                                                        index ===
                                                                        maxRows -
                                                                            1;
                                                                    return (
                                                                        <div
                                                                            key={`col4-${index}`}
                                                                            className={`flex justify-between py-2 px-3 gap-2 ${
                                                                                hasShop &&
                                                                                !isLastRow
                                                                                    ? "border-b border-gray-200"
                                                                                    : ""
                                                                            }`}
                                                                        >
                                                                            {col4[
                                                                                index
                                                                            ] ? (
                                                                                <>
                                                                                    <span>
                                                                                        {
                                                                                            col4[
                                                                                                index
                                                                                            ]
                                                                                                .name
                                                                                        }
                                                                                    </span>
                                                                                    {col4[
                                                                                        index
                                                                                    ]
                                                                                        .enabled ? (
                                                                                        <span
                                                                                            className={getAmountColorClass(
                                                                                                col4[
                                                                                                    index
                                                                                                ]
                                                                                                    .balance
                                                                                            )}
                                                                                        >
                                                                                            {
                                                                                                col4[
                                                                                                    index
                                                                                                ]
                                                                                                    .balance
                                                                                            }{" "}
                                                                                            Р
                                                                                        </span>
                                                                                    ) : (
                                                                                        <>
                                                                                            <div className="flex-1">
                                                                                                <span className="bg-red-50 text-red-500 px-2 py-1 rounded-full text-xs">
                                                                                                    Выключен
                                                                                                </span>
                                                                                            </div>
                                                                                            <span className="text-red-500">
                                                                                                Выключен
                                                                                            </span>
                                                                                        </>
                                                                                    )}
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <span></span>
                                                                                    <span></span>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                }
                                                            )}
                                                        </div>
                                                    )}
                                                </>
                                            );
                                        })()}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
                {showShopOperations && (
                    <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
                        <p className="mb-4">Работа с точками</p>
                        <div className="calendar bg-gray-50 border border-gray-200 rounded-xl p-2 flex w-fit items-center gap-2 mb-4">
                            <svg
                                width="15"
                                height="17"
                                viewBox="0 0 15 17"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M4.46678 4.38337V0.916748M10.5334 4.38337V0.916748M1 7.41667V4.38337C1 3.42609 1.77603 2.65006 2.73331 2.65006H12.2667C13.224 2.65006 14 3.42609 14 4.38337V7.41667M1 7.41667V14.3499C1 15.3072 1.77603 16.0832 2.73331 16.0832H12.2667C13.224 16.0832 14 15.3072 14 14.3499V7.41667M1 7.41667H14"
                                    stroke="#4A5565"
                                    strokeWidth="1.29998"
                                    strokeLinecap="round"
                                />
                            </svg>
                            <DatePicker
                                selected={selectedDate}
                                onChange={(date: Date | null) =>
                                    setSelectedDate(date || new Date())
                                }
                                dateFormat="dd/MM/yyyy"
                                className="w-[140px]"
                            />
                        </div>
                        <div>
                            <div className="grid grid-cols-4 p-2 px-4 bg-gray-50 rounded-xl mb-4 text-sm sm:text-base">
                                <span className="overflow-hidden text-ellipsis">
                                    Название
                                </span>
                                <span className="overflow-hidden text-ellipsis">
                                    Приход
                                </span>
                                <span className="overflow-hidden text-ellipsis">
                                    Расход
                                </span>
                                <span className="overflow-hidden text-ellipsis">
                                    Остаток
                                </span>
                            </div>
                            {shops.map((shop) => {
                                const shopOperations =
                                    getOperationsForShopAndDate(
                                        shop.id,
                                        selectedDate
                                    );
                                const income = shopOperations
                                    .filter((op) => op.amount > 0)
                                    .reduce((sum, op) => sum + op.amount, 0);
                                const expense = shopOperations
                                    .filter((op) => op.amount < 0)
                                    .reduce(
                                        (sum, op) => sum + Math.abs(op.amount),
                                        0
                                    );
                                return (
                                    <div
                                        key={shop.id}
                                        className={`grid overflow-hidden border border-gray-200 rounded-xl mb-4 ${
                                            expandedShops[shop.id]
                                                ? "grid-rows-[1fr_auto]"
                                                : "grid-rows-[1fr_0px]"
                                        }`}
                                        onClick={() =>
                                            toggleShopExpansion(shop.id)
                                        }
                                    >
                                        <div className="grid grid-cols-4 py-4 px-4 text-sm items-center sm:text-base">
                                            <span className="text-center sm:text-left cursor-pointer">
                                                {shop.name}
                                            </span>
                                            <div className="md:block flex items-center justify-center">
                                                <button
                                                    className="text-green-500 bg-green-50 p-2 rounded-xl cursor-pointer"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setIsModal3Open({
                                                            open: true,
                                                            shopId: shop.id,
                                                        });
                                                    }}
                                                >
                                                    {income}
                                                </button>
                                            </div>
                                            <div className="md:block flex items-center justify-center">
                                                <button
                                                    className="text-red-500 bg-red-50 p-2 rounded-xl cursor-pointer"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setIsModal2Open({
                                                            open: true,
                                                            shopId: shop.id,
                                                        });
                                                    }}
                                                >
                                                    {expense}
                                                </button>
                                            </div>
                                            <div className="md:block flex items-center justify-center">
                                                <span
                                                    className={getAmountColorClass(
                                                        shop.balance
                                                    )}
                                                >
                                                    {shop.balance}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="border-t border-gray-200 operations-history">
                                            <div className="p-3">
                                                {getHistoryTitle(selectedDate)}:
                                            </div>
                                            {shopOperations.map((op) => (
                                                <div
                                                    key={op.id}
                                                    className="flex gap-2 p-3"
                                                >
                                                    <div
                                                        className={getAmountColorClass(
                                                            op.amount
                                                        )}
                                                    >
                                                        {op.amount > 0
                                                            ? `+${op.amount}`
                                                            : op.amount}
                                                    </div>
                                                    <div className="flex-1">
                                                        {op.comment}
                                                    </div>
                                                    <div className="text-sm opacity-50">
                                                        {op.time}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
                {showShopEditing && (
                    <div className="bg-white p-4 border border-gray-200 rounded-xl mb-4">
                        <p className="mb-4">Редактирование точек</p>
                        {shops.map((shop) => (
                            <div
                                key={shop.id}
                                className={`flex justify-center sm:justify-between gap-4 border p-4 rounded-lg items-center mb-4 flex-wrap ${
                                    shop.enabled
                                        ? "border-gray-200"
                                        : "border-red-200"
                                }`}
                            >
                                <div className="flex items-center gap-2">
                                    <p>{shop.name}</p>
                                    <div>
                                        <div
                                            className={`${
                                                shop.enabled ? "hidden" : ""
                                            } bg-red-50 text-xs p-2 rounded-full w-fit text-red-500`}
                                        >
                                            Выключен
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2 items-center justify-center sm:justify-baseline flex-wrap">
                                    <button
                                        className="bg-red-50 p-2 px-4 rounded-lg w-fit text-red-500 cursor-pointer"
                                        onClick={() =>
                                            setIsDeleteModalOpen({
                                                open: true,
                                                shopId: shop.id,
                                            })
                                        }
                                    >
                                        Удалить
                                    </button>
                                    <button
                                        className="border border-gray-200 p-2 px-4 rounded-lg cursor-pointer"
                                        onClick={() => toggleShop(shop.id)}
                                    >
                                        {shop.enabled
                                            ? "Выключить"
                                            : "Включить"}
                                    </button>
                                    <button
                                        className="border border-gray-200 p-2 px-4 rounded-lg flex items-center gap-2 cursor-pointer"
                                        onClick={() =>
                                            setIsModal1Open({
                                                open: true,
                                                shopId: shop.id,
                                            })
                                        }
                                    >
                                        <svg
                                            width="15"
                                            height="16"
                                            viewBox="0 0 15 16"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M2.48071 14.2555L4.00093 13.8212C4.16434 13.7745 4.31316 13.6869 4.43333 13.5668L13.9189 4.08121C14.1288 3.87134 14.2396 3.57789 14.1939 3.28463C13.9885 1.96486 13.4528 1.49006 12.2144 1.30426C11.9215 1.2603 11.629 1.37105 11.4196 1.58051L1.9333 11.0668C1.81315 11.1869 1.72559 11.3357 1.6789 11.4991L1.2445 13.0192C1.02892 13.7736 1.72634 14.471 2.48071 14.2555Z"
                                                stroke="black"
                                                strokeOpacity="0.5"
                                                strokeWidth="1.5"
                                            />
                                        </svg>
                                        Изменить название
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button
                            className="border border-gray-200 p-2 px-4 rounded-lg cursor-pointer"
                            onClick={addShop}
                        >
                            Добавить точку
                        </button>
                    </div>
                )}
                {/* <div className="bg-white p-4 border border-gray-200 rounded-xl mb-8">
                    <p className="mb-4">Импорт/Экспорт данных</p>
                    <div className="flex gap-2 justify-center sm:justify-start">
                        <button
                            className="border border-gray-200 p-2 px-4 rounded-lg cursor-pointer"
                            onClick={exportData}
                        >
                            Экспортировать JSON
                        </button>
                        <label className="border border-gray-200 p-2 px-4 rounded-lg cursor-pointer">
                            Импортировать JSON
                            <input
                                type="file"
                                accept=".json"
                                className="hidden"
                                onChange={importData}
                            />
                        </label>
                    </div>
                </div> */}
            </div>
        </>
    );
}
