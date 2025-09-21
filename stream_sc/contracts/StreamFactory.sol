// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./StreamTreasury.sol";
import "./StreamConditionalMarket.sol";
import "./StreamUma.sol";

/**
 * @title StreamFactory
 * @dev Factory contract for deploying and managing Stream prediction markets
 */
contract StreamFactory is Ownable, ReentrancyGuard {
    // Contract instances
    StreamTreasury public immutable treasury;
    StreamConditionalMarket public immutable market;
    StreamUma public immutable oracle;

    // Market creation fee
    uint256 public marketCreationFee;
    address public feeRecipient;

    // Market tracking
    struct MarketInfo {
        string marketId;
        address creator;
        string name;
        string conditions;
        uint256 startTime;
        uint256 endTime;
        uint256 createdAt;
        bool oracleRequested;
        bool resolved;
    }

    mapping(string => MarketInfo) public markets;
    string[] public allMarketIds;
    mapping(address => string[]) public userMarkets;

    // Events
    event MarketCreated(
        string indexed marketId,
        address indexed creator,
        string name,
        uint256 startTime,
        uint256 endTime
    );

    event OracleRequested(
        string indexed marketId,
        bytes32 indexed questionId,
        string ancillaryData
    );

    event MarketResolved(
        string indexed marketId,
        bool winner,
        uint256 resolvedAt
    );

    event MarketCreationFeeUpdated(uint256 oldFee, uint256 newFee);
    event FeeRecipientUpdated(address oldRecipient, address newRecipient);

    // Custom errors
    error MarketAlreadyExists();
    error InvalidTimeRange();
    error InsufficientFee();
    error MarketNotFound();
    error OracleAlreadyRequested();
    error MarketAlreadyResolved();

    constructor(
        address _treasury,
        address _market,
        address _oracle,
        uint256 _marketCreationFee,
        address _feeRecipient
    ) Ownable(msg.sender) {
        treasury = StreamTreasury(_treasury);
        market = StreamConditionalMarket(_market);
        oracle = StreamUma(_oracle);
        marketCreationFee = _marketCreationFee;
        feeRecipient = _feeRecipient;
    }

    /**
     * @dev Create a new prediction market
     * @param marketId Unique market identifier
     * @param name Market name
     * @param conditions Market conditions/description
     * @param startTime Market start timestamp
     * @param endTime Market end timestamp
     */
    function createMarket(
        string calldata marketId,
        string calldata name,
        string calldata conditions,
        uint256 startTime,
        uint256 endTime
    ) external payable nonReentrant {
        // Validate market creation fee
        if (msg.value < marketCreationFee) {
            revert InsufficientFee();
        }

        // Check if market already exists
        if (markets[marketId].createdAt != 0) {
            revert MarketAlreadyExists();
        }

        // Validate time range
        if (endTime <= startTime || startTime <= block.timestamp) {
            revert InvalidTimeRange();
        }

        // Create market in conditional market contract
        market.createMarket(
            marketId,
            msg.sender,
            name,
            conditions,
            startTime,
            endTime
        );

        // Store market info
        markets[marketId] = MarketInfo({
            marketId: marketId,
            creator: msg.sender,
            name: name,
            conditions: conditions,
            startTime: startTime,
            endTime: endTime,
            createdAt: block.timestamp,
            oracleRequested: false,
            resolved: false
        });

        // Track market
        allMarketIds.push(marketId);
        userMarkets[msg.sender].push(marketId);

        // Transfer fee to recipient
        if (marketCreationFee > 0 && feeRecipient != address(0)) {
            (bool success, ) = feeRecipient.call{value: marketCreationFee}("");
            require(success, "Fee transfer failed");
        }

        // Refund excess payment
        if (msg.value > marketCreationFee) {
            (bool success, ) = msg.sender.call{value: msg.value - marketCreationFee}("");
            require(success, "Refund failed");
        }

        emit MarketCreated(marketId, msg.sender, name, startTime, endTime);
    }

    /**
     * @dev Request oracle data for market resolution
     * @param marketId Market to request oracle for
     * @param ancillaryData Question formatted for UMA oracle
     */
    function requestOracle(
        string calldata marketId,
        string calldata ancillaryData
    ) external onlyOwner {
        MarketInfo storage marketInfo = markets[marketId];

        if (marketInfo.createdAt == 0) {
            revert MarketNotFound();
        }

        if (marketInfo.oracleRequested) {
            revert OracleAlreadyRequested();
        }

        if (marketInfo.resolved) {
            revert MarketAlreadyResolved();
        }

        // Request oracle data
        bytes32 questionId = oracle.requestData(
            _addressToString(marketInfo.creator),
            marketId,
            ancillaryData
        );

        // Update market info
        marketInfo.oracleRequested = true;

        emit OracleRequested(marketId, questionId, ancillaryData);
    }

    /**
     * @dev Resolve market using oracle result
     * @param marketId Market to resolve
     */
    function resolveMarket(string calldata marketId) external onlyOwner {
        MarketInfo storage marketInfo = markets[marketId];

        if (marketInfo.createdAt == 0) {
            revert MarketNotFound();
        }

        if (marketInfo.resolved) {
            revert MarketAlreadyResolved();
        }

        // Check if oracle can resolve the market
        require(oracle.canResolveMarket(marketId), "Oracle result not available");

        // Resolve market through oracle
        oracle.resolveMarket(marketId);

        // Update market info
        marketInfo.resolved = true;

        // Get resolution result
        (bool isClaimed, bool winner) = market.getMarketStatus(marketId);

        emit MarketResolved(marketId, winner, block.timestamp);
    }

    /**
     * @dev Execute order on conditional market
     */
    function executeOrder(
        string calldata marketId,
        string calldata makerOrderId,
        address maker,
        uint256 amountMaker,
        string calldata takerOrderId,
        address taker,
        uint256 amountTaker,
        bool typeCoin,
        uint8 typeOrder
    ) external onlyOwner {
        if (markets[marketId].createdAt == 0) {
            revert MarketNotFound();
        }

        market.executeOrder(
            marketId,
            makerOrderId,
            maker,
            amountMaker,
            takerOrderId,
            taker,
            amountTaker,
            typeCoin,
            StreamConditionalMarket.OrderType(typeOrder)
        );
    }

    /**
     * @dev Get market information
     * @param marketId Market identifier
     * @return Market information struct
     */
    function getMarketInfo(string calldata marketId)
        external view returns (MarketInfo memory) {
        return markets[marketId];
    }

    /**
     * @dev Get all markets created by a user
     * @param user User address
     * @return Array of market IDs
     */
    function getUserMarkets(address user) external view returns (string[] memory) {
        return userMarkets[user];
    }

    /**
     * @dev Get total number of markets
     * @return Total market count
     */
    function getTotalMarkets() external view returns (uint256) {
        return allMarketIds.length;
    }

    /**
     * @dev Get market IDs with pagination
     * @param offset Starting index
     * @param limit Number of markets to return
     * @return Array of market IDs
     */
    function getMarkets(uint256 offset, uint256 limit)
        external view returns (string[] memory) {
        require(offset < allMarketIds.length, "Offset out of bounds");

        uint256 end = offset + limit;
        if (end > allMarketIds.length) {
            end = allMarketIds.length;
        }

        string[] memory result = new string[](end - offset);
        for (uint256 i = offset; i < end; i++) {
            result[i - offset] = allMarketIds[i];
        }

        return result;
    }

    /**
     * @dev Check if market exists
     * @param marketId Market identifier
     * @return True if market exists
     */
    function marketExists(string calldata marketId) external view returns (bool) {
        return markets[marketId].createdAt != 0;
    }

    /**
     * @dev Get market status from conditional market contract
     * @param marketId Market identifier
     * @return isClaimed Whether rewards have been claimed
     * @return winner Who won (true = YES, false = NO)
     */
    function getMarketStatus(string calldata marketId)
        external view returns (bool isClaimed, bool winner) {
        return market.getMarketStatus(marketId);
    }

    // Admin functions

    /**
     * @dev Update market creation fee
     * @param newFee New fee amount
     */
    function setMarketCreationFee(uint256 newFee) external onlyOwner {
        uint256 oldFee = marketCreationFee;
        marketCreationFee = newFee;
        emit MarketCreationFeeUpdated(oldFee, newFee);
    }

    /**
     * @dev Update fee recipient
     * @param newRecipient New fee recipient address
     */
    function setFeeRecipient(address newRecipient) external onlyOwner {
        address oldRecipient = feeRecipient;
        feeRecipient = newRecipient;
        emit FeeRecipientUpdated(oldRecipient, newRecipient);
    }

    /**
     * @dev Emergency withdraw function
     * @param to Recipient address
     */
    function emergencyWithdraw(address to) external onlyOwner {
        uint256 balance = address(this).balance;
        (bool success, ) = to.call{value: balance}("");
        require(success, "Withdrawal failed");
    }

    // Helper functions

    /**
     * @dev Convert address to string
     * @param addr Address to convert
     * @return String representation of address
     */
    function _addressToString(address addr) internal pure returns (string memory) {
        bytes32 value = bytes32(uint256(uint160(addr)));
        bytes memory alphabet = "0123456789abcdef";
        bytes memory str = new bytes(42);
        str[0] = '0';
        str[1] = 'x';
        for (uint256 i = 0; i < 20; i++) {
            str[2 + i * 2] = alphabet[uint8(value[i + 12] >> 4)];
            str[3 + i * 2] = alphabet[uint8(value[i + 12] & 0x0f)];
        }
        return string(str);
    }

    // Receive function to accept ETH
    receive() external payable {}
}