-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 04, 2026 at 04:43 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `jobs_hub_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `applications`
--

CREATE TABLE `applications` (
  `id` int(11) NOT NULL,
  `job_id` int(11) NOT NULL,
  `worker_id` int(11) NOT NULL,
  `status` varchar(20) DEFAULT 'pending',
  `message` text DEFAULT NULL,
  `applied_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `applications`
--

INSERT INTO `applications` (`id`, `job_id`, `worker_id`, `status`, `message`, `applied_at`) VALUES
(1, 1, 1, 'pending', '', '2026-10-15 16:59:55'),
(7, 4, 1, 'accepted', '', '2026-10-27 07:15:54'),
(9, 5, 1, 'accepted', '', '2026-11-04 15:03:22'),
(18, 4, 8, 'pending', '', '2026-12-04 15:20:35'),
(19, 1, 8, 'pending', '', '2026-12-04 15:23:28'),
(20, 6, 8, 'pending', '', '2026-12-04 15:24:47');

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` int(11) NOT NULL,
  `client_id` int(11) DEFAULT NULL,
  `title` varchar(150) NOT NULL,
  `category` varchar(50) NOT NULL,
  `location` varchar(100) NOT NULL,
  `pay` int(11) NOT NULL,
  `duration` varchar(50) NOT NULL,
  `description` text NOT NULL,
  `status` varchar(20) DEFAULT 'open',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `deadline` date NOT NULL,
  `skills` varchar(500) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `jobs`
--

INSERT INTO `jobs` (`id`, `client_id`, `title`, `category`, `location`, `pay`, `duration`, `description`, `status`, `created_at`, `deadline`, `skills`) VALUES
(1, NULL, 'Plamber', 'plumbing', 'Lira', 5000, '5 day', 'Needed in Lira', 'open', '2026-10-15 14:36:37', '2026-10-22', 'Time management, Communication'),
(4, NULL, 'Clothing cleaning is needed', 'cleaning', 'Lira', 50000, '1 day', 'Knowledge', 'open', '2026-10-27 07:15:11', '2026-10-27', 'Time management'),
(5, NULL, 'Machanica is needed', 'moving', 'lira', 50000, '1 week', 'To repair motocycle', 'open', '2026-11-04 14:09:14', '2026-11-04', 'Time management, Attention to detail'),
(6, NULL, 'MECH', 'cleaning', 'Gulu', 50000, '4 hours a day', 'All apply', 'open', '2026-12-04 15:24:34', '2026-12-05', 'Technical');

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `job_id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `role` varchar(20) DEFAULT 'worker',
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `full_name`, `phone`, `email`, `location`, `role`, `password`, `created_at`) VALUES
(1, 'Okello', '0780809665', 'denisokello653@gmail.com', 'Lira', 'worker', '$2y$10$YB0ChP.rPtNq2oiPEs59r.wPt1kZJ5ko.iehhF5xdnjcwruhqyjnK', '2026-09-25 09:47:51'),
(2, 'Denis', '0786095891', 'denisokello653@gnail.com', 'Gulu', 'client', '$2y$10$JsYJAB4rueL0GsUwOjZyMOYJ.4aNdnuzIWRFg2DsHvkPswCZHcEda', '2026-09-27 07:53:03'),
(4, 'Odyek Geoffry', '0772158571', 'deyekgmail.com', 'Lira', 'client', '$2y$10$ehld/qLCGGVomEaDVViqE.A/oAb7wreEU5RUOHKNRdoXQfPFH432a', '2026-10-31 11:55:08'),
(5, 'Okeny ivan', '0785331129', 'ivangdfg', '677', 'worker', '$2y$10$ANfoGDFoqcV.zGP4vFJ6pepyN.KuCRU3ZEHkX0ekftVg8e63U83km', '2026-10-31 12:51:00'),
(6, 'fiona', '0712345678', 'fiona @gmail.com', 'kampala', 'client', '$2y$10$0BGOLR0v4GYnM8O2/GYt2u3xw50E.fWho7OZJ9edaKgtFSOAiBDym', '2026-11-03 11:28:13'),
(8, 'Elison', '0781092108', 'jammimelison@gmail.com', 'Laroo', 'worker', '$2y$10$LDUovVJgMY719dL71rno8uXBBGY6oCe3LNTFSelULwpYx4qPjQYqy', '2026-12-04 15:17:50'),
(9, 'Karl', '0781092109', 'karl@gmail.com', 'Lira', 'client', '$2y$10$UdNU5TxhFUkO57XhrB0gveHxZ98mq2fGVXAlD3aD8db/uuaChRdTO', '2026-12-04 15:22:51');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `applications`
--
ALTER TABLE `applications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_application` (`job_id`,`worker_id`),
  ADD KEY `worker_id` (`worker_id`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `client_id` (`client_id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `job_id` (`job_id`),
  ADD KEY `sender_id` (`sender_id`),
  ADD KEY `receiver_id` (`receiver_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phone` (`phone`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `applications`
--
ALTER TABLE `applications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `applications`
--
ALTER TABLE `applications`
  ADD CONSTRAINT `applications_ibfk_1` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `applications_ibfk_2` FOREIGN KEY (`worker_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `jobs`
--
ALTER TABLE `jobs`
  ADD CONSTRAINT `jobs_ibfk_1` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_ibfk_3` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
