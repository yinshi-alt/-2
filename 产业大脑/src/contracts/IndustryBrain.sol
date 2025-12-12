pragma solidity ^0.8.0;

contract IndustryBrain {
    // 采购订单结构体
    struct PurchaseOrder {
        string id;
        string buyer;
        string seller;
        uint256 amount;
        string status;
        string hashValue;
        string timestamp;
    }

    // 物流凭证结构体
    struct LogisticsVoucher {
        string id;
        string orderId;
        string carrier;
        string origin;
        string destination;
        string status;
        string hashValue;
        string timestamp;
    }

    // 发票结构体
    struct Invoice {
        string id;
        string orderId;
        uint256 amount;
        string issuer;
        string recipient;
        string status;
        string hashValue;
        string timestamp;
    }

    // 确权记录结构体
    struct RightsConfirmation {
        string id;
        string orderId;
        string bankId;
        string dataHash;
        string signature;
        string status;
        string timestamp;
    }

    // 融资申请结构体
    struct FinancingApplication {
        string id;
        string orderId;
        string enterpriseId;
        uint256 amount;
        string status;
        string timestamp;
    }

    // 事件定义
    event PurchaseOrderCreated(string id, string buyer, string seller, uint256 amount);
    event LogisticsVoucherCreated(string id, string orderId, string carrier);
    event InvoiceCreated(string id, string orderId, uint256 amount);
    event RightsConfirmed(string id, string orderId, string bankId);
    event FinancingStatusUpdated(string id, string status);

    // 存储映射
    mapping(string => PurchaseOrder) private purchaseOrders;
    mapping(string => LogisticsVoucher) private logisticsVouchers;
    mapping(string => Invoice) private invoices;
    mapping(string => RightsConfirmation) private rightsConfirmations;
    mapping(string => FinancingApplication) private financingApplications;

    // 创建采购订单
    function createPurchaseOrder(
        string memory id,
        string memory buyer,
        string memory seller,
        uint256 amount,
        string memory hashValue,
        string memory timestamp
    ) public {
        purchaseOrders[id] = PurchaseOrder({
            id: id,
            buyer: buyer,
            seller: seller,
            amount: amount,
            status: "CREATED",
            hashValue: hashValue,
            timestamp: timestamp
        });

        emit PurchaseOrderCreated(id, buyer, seller, amount);
    }

    // 创建物流凭证
    function createLogisticsVoucher(
        string memory id,
        string memory orderId,
        string memory carrier,
        string memory origin,
        string memory destination,
        string memory hashValue,
        string memory timestamp
    ) public {
        logisticsVouchers[id] = LogisticsVoucher({
            id: id,
            orderId: orderId,
            carrier: carrier,
            origin: origin,
            destination: destination,
            status: "IN_TRANSIT",
            hashValue: hashValue,
            timestamp: timestamp
        });

        emit LogisticsVoucherCreated(id, orderId, carrier);
    }

    // 创建发票
    function createInvoice(
        string memory id,
        string memory orderId,
        uint256 amount,
        string memory issuer,
        string memory recipient,
        string memory hashValue,
        string memory timestamp
    ) public {
        invoices[id] = Invoice({
            id: id,
            orderId: orderId,
            amount: amount,
            issuer: issuer,
            recipient: recipient,
            status: "ISSUED",
            hashValue: hashValue,
            timestamp: timestamp
        });

        emit InvoiceCreated(id, orderId, amount);
    }

    // 确权操作
    function confirmRights(
        string memory id,
        string memory orderId,
        string memory bankId,
        string memory dataHash,
        string memory signature,
        string memory timestamp
    ) public {
        rightsConfirmations[id] = RightsConfirmation({
            id: id,
            orderId: orderId,
            bankId: bankId,
            dataHash: dataHash,
            signature: signature,
            status: "CONFIRMED",
            timestamp: timestamp
        });

        emit RightsConfirmed(id, orderId, bankId);
    }

    // 创建融资申请
    function createFinancingApplication(
        string memory id,
        string memory orderId,
        string memory enterpriseId,
        uint256 amount,
        string memory timestamp
    ) public {
        financingApplications[id] = FinancingApplication({
            id: id,
            orderId: orderId,
            enterpriseId: enterpriseId,
            amount: amount,
            status: "PENDING",
            timestamp: timestamp
        });
    }

    // 更新融资状态
    function updateFinancingStatus(
        string memory id,
        string memory status
    ) public {
        require(bytes(financingApplications[id].id).length > 0, "Financing application not found");
        
        financingApplications[id].status = status;
        
        emit FinancingStatusUpdated(id, status);
    }

    // 查询采购订单
    function getPurchaseOrder(string memory id) public view returns (PurchaseOrder memory) {
        return purchaseOrders[id];
    }

    // 查询物流凭证
    function getLogisticsVoucher(string memory id) public view returns (LogisticsVoucher memory) {
        return logisticsVouchers[id];
    }

    // 查询发票
    function getInvoice(string memory id) public view returns (Invoice memory) {
        return invoices[id];
    }

    // 查询确权记录
    function getRightsConfirmation(string memory id) public view returns (RightsConfirmation memory) {
        return rightsConfirmations[id];
    }

    // 查询融资状态
    function getFinancingStatus(string memory id) public view returns (FinancingApplication memory) {
        return financingApplications[id];
    }
}
