// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title StreamConditionalMarket
 * @dev Conditional prediction market contract for Stream platform
 */
contract StreamConditionalMarket is Ownable, ReentrancyGuard {
    using Strings for uint256;

    // Error codes
    error NotEnoughBalance();
    error InvalidTimeArg();
    error AlreadyClaimed();
    error WrongMarketId();
    error MarketNotFound();
    error Unauthorized();

    // Market structure
    struct Market {
        string marketId;
        address creator;
        string name;
        string conditions;
        uint256 startTime;
        uint256 endTime;
        mapping(address => uint256) yesUsers;
        mapping(address => uint256) noUsers;
        address[] yesUsersList;
        address[] noUsersList;
        bool isClaimed;
        bool winner; // true = yes wins, false = no wins
        bool exists;
    }

    // Order types
    enum OrderType { Mint, Transfer, Merge }

    // State variables
    mapping(string => Market) public markets;
    string[] public marketIds;
    address public adminSigner;

    // Events
    event NewMarketEvent(string indexed marketId, address indexed creator);
    event MintEvent(
        string orderIdYes,
        address userYes,
        uint256 amountYes,
        string orderIdNo,
        address userNo,
        uint256 amountNo
    );
    event TransferEvent(
        string makerOrderId,
        address indexed maker,
        string takerOrderId,
        address indexed taker,
        uint256 amount,
        bool coinType
    );
    event MergeEvent(
        string orderIdYes,
        address userYes,
        uint256 amountYes,
        string orderIdNo,
        address userNo,
        uint256 amountNo
    );
    event ClaimEvent(string indexed marketId, address[] winners, uint256[] amounts);

    constructor(address _adminSigner) Ownable(msg.sender) {
        adminSigner = _adminSigner;
    }

    /**
     * @dev Create a new prediction market
     * @param id Unique market identifier
     * @param creator Market creator address
     * @param name Market name
     * @param conditions Market conditions/description
     * @param startTime Market start timestamp
     * @param endTime Market end timestamp
     */
    function createMarket(
        string memory id,
        address creator,
        string memory name,
        string memory conditions,
        uint256 startTime,
        uint256 endTime
    ) external onlyOwner returns (string memory) {
        if (endTime <= startTime) revert InvalidTimeArg();
        if (markets[id].exists) revert WrongMarketId();

        Market storage newMarket = markets[id];
        newMarket.marketId = id;
        newMarket.creator = creator;
        newMarket.name = name;
        newMarket.conditions = conditions;
        newMarket.startTime = startTime;
        newMarket.endTime = endTime;
        newMarket.isClaimed = false;
        newMarket.winner = false;
        newMarket.exists = true;

        marketIds.push(id);
        emit NewMarketEvent(id, creator);

        return id;
    }

    /**
     * @dev Check YES token balance for a user in a market
     * @param marketId Market identifier
     * @param userAddress User address
     * @return User's YES token balance
     */
    function checkYesBalance(string memory marketId, address userAddress)
        external view returns (uint256) {
        if (!markets[marketId].exists) revert MarketNotFound();
        return markets[marketId].yesUsers[userAddress];
    }

    /**
     * @dev Check NO token balance for a user in a market
     * @param marketId Market identifier
     * @param userAddress User address
     * @return User's NO token balance
     */
    function checkNoBalance(string memory marketId, address userAddress)
        external view returns (uint256) {
        if (!markets[marketId].exists) revert MarketNotFound();
        return markets[marketId].noUsers[userAddress];
    }

    /**
     * @dev Get market information
     * @param marketId Market identifier
     * @return name Market name
     * @return conditions Market conditions
     * @return startTime Market start time
     * @return endTime Market end time
     */
    function getMarketInfo(string memory marketId)
        external view returns (string memory name, string memory conditions, uint256 startTime, uint256 endTime) {
        if (!markets[marketId].exists) revert MarketNotFound();
        Market storage market = markets[marketId];
        return (market.name, market.conditions, market.startTime, market.endTime);
    }

    /**
     * @dev Get market conditions
     * @param marketId Market identifier
     * @return Market conditions
     */
    function getConditions(string memory marketId) external view returns (string memory) {
        if (!markets[marketId].exists) revert MarketNotFound();
        return markets[marketId].conditions;
    }

    /**
     * @dev Get all YES users and their balances
     * @param marketId Market identifier
     * @return users Array of user addresses
     * @return balances Array of corresponding balances
     */
    function getYesUsers(string memory marketId)
        external view returns (address[] memory users, uint256[] memory balances) {
        if (!markets[marketId].exists) revert MarketNotFound();
        Market storage market = markets[marketId];

        users = market.yesUsersList;
        balances = new uint256[](users.length);

        for (uint256 i = 0; i < users.length; i++) {
            balances[i] = market.yesUsers[users[i]];
        }
    }

    /**
     * @dev Get all NO users and their balances
     * @param marketId Market identifier
     * @return users Array of user addresses
     * @return balances Array of corresponding balances
     */
    function getNoUsers(string memory marketId)
        external view returns (address[] memory users, uint256[] memory balances) {
        if (!markets[marketId].exists) revert MarketNotFound();
        Market storage market = markets[marketId];

        users = market.noUsersList;
        balances = new uint256[](users.length);

        for (uint256 i = 0; i < users.length; i++) {
            balances[i] = market.noUsers[users[i]];
        }
    }

    /**
     * @dev Mint new YES/NO tokens (creates matching position)
     */
    function mint(
        string memory marketId,
        string memory orderIdYes,
        address userYes,
        uint256 amountYes,
        string memory orderIdNo,
        address userNo,
        uint256 amountNo
    ) internal {
        Market storage market = markets[marketId];

        // Add to YES users
        if (market.yesUsers[userYes] == 0 && amountYes > 0) {
            market.yesUsersList.push(userYes);
        }
        market.yesUsers[userYes] += amountYes;

        // Add to NO users
        if (market.noUsers[userNo] == 0 && amountNo > 0) {
            market.noUsersList.push(userNo);
        }
        market.noUsers[userNo] += amountNo;

        emit MintEvent(orderIdYes, userYes, amountYes, orderIdNo, userNo, amountNo);
    }

    /**
     * @dev Transfer tokens between users
     */
    function transfer(
        string memory marketId,
        string memory makerOrderId,
        address maker,
        string memory takerOrderId,
        address taker,
        uint256 amount,
        bool coinType // true = YES, false = NO
    ) internal {
        Market storage market = markets[marketId];

        if (coinType) {
            // Transfer YES tokens
            if (market.yesUsers[maker] < amount) revert NotEnoughBalance();

            market.yesUsers[maker] -= amount;

            if (market.yesUsers[taker] == 0) {
                market.yesUsersList.push(taker);
            }
            market.yesUsers[taker] += amount;
        } else {
            // Transfer NO tokens
            if (market.noUsers[maker] < amount) revert NotEnoughBalance();

            market.noUsers[maker] -= amount;

            if (market.noUsers[taker] == 0) {
                market.noUsersList.push(taker);
            }
            market.noUsers[taker] += amount;
        }

        emit TransferEvent(makerOrderId, maker, takerOrderId, taker, amount, coinType);
    }

    /**
     * @dev Burn/merge YES and NO tokens (opposite of mint)
     */
    function burn(
        string memory marketId,
        string memory orderIdYes,
        address userYes,
        uint256 amountYes,
        string memory orderIdNo,
        address userNo,
        uint256 amountNo
    ) internal {
        Market storage market = markets[marketId];

        if (market.yesUsers[userYes] < amountYes || market.noUsers[userNo] < amountNo) {
            revert NotEnoughBalance();
        }

        market.yesUsers[userYes] -= amountYes;
        market.noUsers[userNo] -= amountNo;

        emit MergeEvent(orderIdYes, userYes, amountYes, orderIdNo, userNo, amountNo);
    }

    /**
     * @dev Execute an order (mint, transfer, or merge)
     */
    function executeOrder(
        string memory marketId,
        string memory makerOrderId,
        address maker,
        uint256 amountMaker,
        string memory takerOrderId,
        address taker,
        uint256 amountTaker,
        bool typeCoin,
        OrderType typeOrder
    ) external onlyOwner {
        if (!markets[marketId].exists) revert MarketNotFound();

        if (typeOrder == OrderType.Mint) {
            mint(marketId, makerOrderId, maker, amountMaker, takerOrderId, taker, amountTaker);
        } else if (typeOrder == OrderType.Transfer) {
            transfer(marketId, makerOrderId, maker, takerOrderId, taker, amountTaker, typeCoin);
        } else if (typeOrder == OrderType.Merge) {
            burn(marketId, makerOrderId, maker, amountMaker, takerOrderId, taker, amountTaker);
        }
    }

    /**
     * @dev Claim rewards after market resolution
     * @param marketId Market identifier
     * @param winner True if YES wins, false if NO wins
     */
    function claimReward(string memory marketId, bool winner) external onlyOwner {
        Market storage market = markets[marketId];

        if (!market.exists) revert WrongMarketId();
        if (market.isClaimed) revert AlreadyClaimed();

        market.isClaimed = true;
        market.winner = winner;

        address[] memory winners;
        uint256[] memory amounts;

        if (winner) {
            // YES won
            winners = market.yesUsersList;
            amounts = new uint256[](winners.length);
            for (uint256 i = 0; i < winners.length; i++) {
                amounts[i] = market.yesUsers[winners[i]];
            }
        } else {
            // NO won
            winners = market.noUsersList;
            amounts = new uint256[](winners.length);
            for (uint256 i = 0; i < winners.length; i++) {
                amounts[i] = market.noUsers[winners[i]];
            }
        }

        emit ClaimEvent(marketId, winners, amounts);
    }

    /**
     * @dev Get all market IDs
     * @return Array of all market IDs
     */
    function getAllMarkets() external view returns (string[] memory) {
        return marketIds;
    }

    /**
     * @dev Update admin signer (owner only)
     * @param newAdminSigner New admin signer address
     */
    function updateAdminSigner(address newAdminSigner) external onlyOwner {
        adminSigner = newAdminSigner;
    }

    /**
     * @dev Check if market exists
     * @param marketId Market identifier
     * @return True if market exists
     */
    function marketExists(string memory marketId) external view returns (bool) {
        return markets[marketId].exists;
    }

    /**
     * @dev Get market status
     * @param marketId Market identifier
     * @return isClaimed Whether rewards have been claimed
     * @return winner Who won (true = YES, false = NO)
     */
    function getMarketStatus(string memory marketId) external view returns (bool isClaimed, bool winner) {
        if (!markets[marketId].exists) revert MarketNotFound();
        return (markets[marketId].isClaimed, markets[marketId].winner);
    }
}