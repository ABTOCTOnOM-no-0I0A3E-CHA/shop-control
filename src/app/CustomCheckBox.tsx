function CustomCheckBox({
    checked,
    onClick,
}: {
    checked: boolean;
    onClick: () => void;
}) {
    return (
        <div
            className={`w-[17px] h-[17px] flex items-center justify-center rounded-md cursor-pointer ${
                checked ? "bg-black" : "bg-gray-200"
            }`}
            onClick={onClick}
        >
            <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={onClick}
            />
            {checked && (
                <span>
                    <svg
                        width="12"
                        height="9"
                        viewBox="0 0 12 9"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M1 5L3.92929 7.92929C3.96834 7.96834 4.03166 7.96834 4.07071 7.92929L10.5 1.5"
                            stroke="white"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </svg>
                </span>
            )}
        </div>
    );
}

export default CustomCheckBox;
