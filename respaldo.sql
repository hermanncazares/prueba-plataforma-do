-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: plataforma_evaluacion
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `account`
--

DROP TABLE IF EXISTS `account`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `account` (
  `idUser` int NOT NULL AUTO_INCREMENT,
  `user` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('colaborador','evaluador','administrador') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'colaborador',
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `fkPerson` int NOT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idUser`),
  UNIQUE KEY `uq_account_user` (`user`),
  UNIQUE KEY `uq_account_fkPerson` (`fkPerson`),
  CONSTRAINT `fk_account_person` FOREIGN KEY (`fkPerson`) REFERENCES `person` (`idPerson`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=86 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `account`
--

LOCK TABLES `account` WRITE;
/*!40000 ALTER TABLE `account` DISABLE KEYS */;
INSERT INTO `account` VALUES (11,'sistemas','gr2001','administrador',1,12,'2026-10-28 17:22:21','2026-10-28 17:22:21'),(15,'solea','1410','evaluador',1,16,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(16,'jparra','1410','evaluador',1,17,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(17,'sfernandez','1410','evaluador',1,18,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(18,'aflores','1410','evaluador',1,19,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(19,'nreyna','1410','evaluador',1,32,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(20,'mdurazo','1410','evaluador',1,39,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(21,'wzempoalt','1410','evaluador',1,44,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(22,'rjimenez','1410','evaluador',1,48,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(23,'mrazo','1410','evaluador',1,53,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(24,'lflores','1410','evaluador',1,61,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(25,'riflores','1410','evaluador',1,64,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(26,'hbracamontes','1410','evaluador',1,70,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(27,'mosorio','1410','evaluador',1,75,'2026-11-30 19:47:17','2026-12-01 18:47:16'),(28,'amandujano','1410','evaluador',1,83,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(29,'jbacasegua','1410','evaluador',1,84,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(30,'raflores','1410','colaborador',1,20,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(31,'jvega','1410','colaborador',1,21,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(32,'hmajulio','1410','colaborador',1,22,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(33,'dvalverde','1410','colaborador',1,23,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(34,'mmoroyoqui','1410','colaborador',1,24,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(35,'mruiz','1410','colaborador',1,25,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(36,'rvalenzuela','1410','colaborador',1,26,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(37,'smojica','1410','colaborador',1,27,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(38,'jlopez','1410','colaborador',1,28,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(39,'mmedina','1410','colaborador',1,29,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(40,'evalenzuela','1410','colaborador',1,30,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(41,'mmendez','1410','colaborador',1,31,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(42,'hsanchez','1410','colaborador',1,33,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(43,'ezazueta','1410','colaborador',1,34,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(44,'csoto','1410','colaborador',1,35,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(45,'jflores','1410','colaborador',1,36,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(46,'jmedina','1410','colaborador',1,37,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(47,'isoto','1410','colaborador',1,38,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(48,'ibriceno','1410','colaborador',1,40,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(49,'cmartinez','1410','colaborador',1,41,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(50,'mgiron','1410','colaborador',1,42,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(51,'rhernandez','1410','colaborador',1,43,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(52,'geaguilar','1410','colaborador',1,45,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(53,'ggaguilar','1410','colaborador',1,46,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(54,'aapodaca','1410','colaborador',1,47,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(55,'rportillo','1410','colaborador',1,49,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(56,'jnunez','1410','colaborador',1,50,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(57,'fhurtado','1410','colaborador',1,51,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(58,'covalle','1410','colaborador',1,52,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(59,'elopez','1410','colaborador',1,54,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(60,'lburboa','1410','colaborador',1,55,'2026-11-30 19:47:17','2026-12-01 18:43:24'),(61,'eduarte','1410','colaborador',1,56,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(62,'jvasquez','1410','colaborador',1,57,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(63,'maguilar','1410','colaborador',1,58,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(64,'yesquer','1410','colaborador',1,59,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(65,'aaguilar','1410','colaborador',1,60,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(66,'lvalenzuela','1410','colaborador',1,62,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(67,'ileal','1410','colaborador',1,63,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(68,'smolina','1410','colaborador',1,65,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(69,'tcabrera','1410','colaborador',1,66,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(70,'egaytan','1410','colaborador',1,67,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(71,'vromero','1410','colaborador',1,68,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(72,'jesquer','1410','colaborador',1,69,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(73,'drascon','1410','colaborador',1,71,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(74,'jcantu','1410','colaborador',1,72,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(75,'malcantar','1410','colaborador',1,73,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(76,'prodriguez','1410','colaborador',1,74,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(77,'lbacasiari','1410','colaborador',1,76,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(78,'rverdugo','1410','colaborador',1,77,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(79,'jhernandez','1410','colaborador',1,78,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(80,'vparra','1410','colaborador',1,79,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(81,'dcampoy','1410','colaborador',1,80,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(82,'hcazares','1410','colaborador',1,81,'2026-11-30 19:47:17','2026-12-01 18:50:58'),(83,'cruelas','1410','colaborador',1,82,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(84,'dmonje','1410','colaborador',1,85,'2026-11-30 19:47:17','2026-11-30 19:47:17'),(85,'planeaciondo','gr.gr2026','administrador',1,143,'2026-12-18 17:47:52','2026-12-18 17:47:52');
/*!40000 ALTER TABLE `account` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comment`
--

DROP TABLE IF EXISTS `comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comment` (
  `idComment` int NOT NULL AUTO_INCREMENT,
  `fkReport` int NOT NULL,
  `commentNumber` tinyint NOT NULL,
  `commentType` enum('colaborador','jefe','plan') COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idComment`),
  UNIQUE KEY `uq_comment_tipo` (`fkReport`,`commentType`),
  KEY `idx_comment_report` (`fkReport`),
  CONSTRAINT `fk_comment_report` FOREIGN KEY (`fkReport`) REFERENCES `report` (`idReport`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comment`
--

LOCK TABLES `comment` WRITE;
/*!40000 ALTER TABLE `comment` DISABLE KEYS */;
INSERT INTO `comment` VALUES (40,14,1,'colaborador','fg','2026-12-04 18:52:47','2026-12-07 16:44:05'),(41,14,2,'jefe','texto','2026-12-04 18:52:47','2026-12-07 16:44:30'),(42,14,3,'plan','texto','2026-12-04 18:52:47','2026-12-07 16:44:30'),(43,15,1,'colaborador',NULL,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(44,15,2,'jefe',NULL,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(45,15,3,'plan',NULL,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(46,16,1,'colaborador',NULL,'2026-12-18 17:48:34','2026-12-18 17:48:34'),(47,16,2,'jefe',NULL,'2026-12-18 17:48:34','2026-12-18 17:48:34'),(48,16,3,'plan',NULL,'2026-12-18 17:48:34','2026-12-18 17:48:34');
/*!40000 ALTER TABLE `comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `competency`
--

DROP TABLE IF EXISTS `competency`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `competency` (
  `idCompetency` int NOT NULL AUTO_INCREMENT,
  `fkReport` int NOT NULL,
  `competencyNumber` tinyint NOT NULL,
  `competencyName` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `competencyDescription` varchar(400) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `scoreCompetency` tinyint DEFAULT NULL,
  `appliesTo` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idCompetency`),
  UNIQUE KEY `uq_competency_numero` (`fkReport`,`competencyNumber`),
  KEY `idx_competency_report` (`fkReport`),
  CONSTRAINT `fk_competency_report` FOREIGN KEY (`fkReport`) REFERENCES `report` (`idReport`) ON DELETE CASCADE,
  CONSTRAINT `ck_competency_score` CHECK ((`scoreCompetency` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=81 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `competency`
--

LOCK TABLES `competency` WRITE;
/*!40000 ALTER TABLE `competency` DISABLE KEYS */;
INSERT INTO `competency` VALUES (66,14,1,'Trabajo en equipo','Colabora activamente, apoya a compañeros y contribuye al logro grupal.',5,1,'2026-12-04 18:52:47','2026-12-07 16:38:59'),(67,14,2,'Resolución de problemas','Identifica causas, propone soluciones efectivas y actúa con criterio.',5,1,'2026-12-04 18:52:47','2026-12-07 16:38:59'),(68,14,3,'Orientación a resultados','Se enfoca en alcanzar metas con calidad y dentro de los plazos establecidos.',5,1,'2026-12-04 18:52:47','2026-12-04 18:53:56'),(69,14,4,'Comunicación','Expresa ideas con claridad, escucha activamente y se comunica de forma asertiva.',5,1,'2026-12-04 18:52:47','2026-12-07 16:38:59'),(70,14,5,'Liderazgo','Guía, motiva e influye positivamente en su entorno para lograr objetivos comunes.',4,0,'2026-12-04 18:52:47','2026-12-07 16:38:59'),(71,15,1,'Trabajo en equipo','Colabora activamente, apoya a compañeros y contribuye al logro grupal.',NULL,1,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(72,15,2,'Resolución de problemas','Identifica causas, propone soluciones efectivas y actúa con criterio.',NULL,1,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(73,15,3,'Orientación a resultados','Se enfoca en alcanzar metas con calidad y dentro de los plazos establecidos.',NULL,1,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(74,15,4,'Comunicación','Expresa ideas con claridad, escucha activamente y se comunica de forma asertiva.',NULL,1,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(75,15,5,'Liderazgo','Guía, motiva e influye positivamente en su entorno para lograr objetivos comunes.',NULL,1,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(76,16,1,'Trabajo en equipo','Colabora activamente, apoya a compañeros y contribuye al logro grupal.',NULL,1,'2026-12-18 17:48:34','2026-12-18 17:48:34'),(77,16,2,'Resolución de problemas','Identifica causas, propone soluciones efectivas y actúa con criterio.',NULL,1,'2026-12-18 17:48:34','2026-12-18 17:48:34'),(78,16,3,'Orientación a resultados','Se enfoca en alcanzar metas con calidad y dentro de los plazos establecidos.',NULL,1,'2026-12-18 17:48:34','2026-12-18 17:48:34'),(79,16,4,'Comunicación','Expresa ideas con claridad, escucha activamente y se comunica de forma asertiva.',NULL,1,'2026-12-18 17:48:34','2026-12-18 17:48:34'),(80,16,5,'Liderazgo','Guía, motiva e influye positivamente en su entorno para lograr objetivos comunes.',NULL,1,'2026-12-18 17:48:34','2026-12-18 17:48:34');
/*!40000 ALTER TABLE `competency` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `competency_catalog`
--

DROP TABLE IF EXISTS `competency_catalog`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `competency_catalog` (
  `idCatalog` int NOT NULL AUTO_INCREMENT,
  `orderNumber` tinyint NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(400) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `optional` tinyint(1) NOT NULL DEFAULT '0',
  `active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`idCatalog`),
  UNIQUE KEY `uq_catalog_order` (`orderNumber`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `competency_catalog`
--

LOCK TABLES `competency_catalog` WRITE;
/*!40000 ALTER TABLE `competency_catalog` DISABLE KEYS */;
INSERT INTO `competency_catalog` VALUES (1,1,'Trabajo en equipo','Colabora activamente, apoya a compañeros y contribuye al logro grupal.',0,1),(2,2,'Resolución de problemas','Identifica causas, propone soluciones efectivas y actúa con criterio.',0,1),(3,3,'Orientación a resultados','Se enfoca en alcanzar metas con calidad y dentro de los plazos establecidos.',0,1),(4,4,'Comunicación','Expresa ideas con claridad, escucha activamente y se comunica de forma asertiva.',0,1),(5,5,'Liderazgo','Guía, motiva e influye positivamente en su entorno para lograr objetivos comunes.',1,1);
/*!40000 ALTER TABLE `competency_catalog` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `department`
--

DROP TABLE IF EXISTS `department`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `department` (
  `idDepartment` int NOT NULL AUTO_INCREMENT,
  `name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idDepartment`),
  UNIQUE KEY `uq_department_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `department`
--

LOCK TABLES `department` WRITE;
/*!40000 ALTER TABLE `department` DISABLE KEYS */;
INSERT INTO `department` VALUES (1,'Dirección',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(2,'Gerencia de Planta',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(3,'Gerencia de Calidad',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(4,'Producción',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(5,'Embarques',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(6,'Recursos Humanos',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(7,'Planeación',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(8,'Mantenimiento',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(9,'Compras y Almacén',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(10,'Rendimiento',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(11,'Calidad',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(12,'SHE',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(13,'Ingeniería',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(14,'Desarrollo Organizacional',1,'2026-11-30 19:28:22','2026-11-30 19:28:22'),(15,'Planeación y Mtto Eléctrico',1,'2026-11-30 19:28:22','2026-11-30 19:28:22');
/*!40000 ALTER TABLE `department` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `objective`
--

DROP TABLE IF EXISTS `objective`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `objective` (
  `idObjective` int NOT NULL AUTO_INCREMENT,
  `fkReport` int NOT NULL,
  `objectiveNumber` tinyint NOT NULL,
  `content` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `weightObjective` decimal(5,2) NOT NULL DEFAULT '0.00',
  `establishedGoal` decimal(12,2) DEFAULT NULL,
  `unit` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '%',
  `realResult` decimal(12,2) DEFAULT NULL,
  `commitmentDate` date DEFAULT NULL,
  `accomplishment` decimal(7,2) DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idObjective`),
  UNIQUE KEY `uq_objective_numero` (`fkReport`,`objectiveNumber`),
  KEY `idx_objective_report` (`fkReport`),
  CONSTRAINT `fk_objective_report` FOREIGN KEY (`fkReport`) REFERENCES `report` (`idReport`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=555 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `objective`
--

LOCK TABLES `objective` WRITE;
/*!40000 ALTER TABLE `objective` DISABLE KEYS */;
INSERT INTO `objective` VALUES (530,15,1,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(531,15,2,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(532,15,3,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(533,15,4,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(534,15,5,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-07 16:40:52','2026-12-07 16:40:52'),(540,14,1,'objetivos',8.00,90.00,'%',80.00,'2026-12-31',88.89,'2026-12-07 16:44:30','2026-12-07 16:44:30'),(541,14,2,'objetivos',8.00,90.00,'%',80.00,'2026-12-31',88.89,'2026-12-07 16:44:30','2026-12-07 16:44:30'),(542,14,3,'objetivos',8.00,90.00,'%',80.00,'2026-12-23',88.89,'2026-12-07 16:44:30','2026-12-07 16:44:30'),(543,14,4,'objetivos',16.00,100.00,'%',110.00,NULL,110.00,'2026-12-07 16:44:30','2026-12-07 16:44:30'),(544,14,5,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-07 16:44:30','2026-12-07 16:44:30'),(550,16,1,'Reducir un 10% de merma en productos decongelado. para el 31 de diciembre de 2026',0.00,NULL,'%',NULL,NULL,NULL,'2026-12-18 22:31:02','2026-12-18 22:31:02'),(551,16,2,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-18 22:31:02','2026-12-18 22:31:02'),(552,16,3,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-18 22:31:02','2026-12-18 22:31:02'),(553,16,4,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-18 22:31:02','2026-12-18 22:31:02'),(554,16,5,NULL,0.00,NULL,'%',NULL,NULL,NULL,'2026-12-18 22:31:02','2026-12-18 22:31:02');
/*!40000 ALTER TABLE `objective` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `period`
--

DROP TABLE IF EXISTS `period`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `period` (
  `idPeriod` int NOT NULL AUTO_INCREMENT,
  `period` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `openAt` date NOT NULL,
  `closeAt` date NOT NULL,
  `isCurrent` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `currentFlag` tinyint GENERATED ALWAYS AS (if(`isCurrent`,1,NULL)) STORED,
  PRIMARY KEY (`idPeriod`),
  UNIQUE KEY `uq_period_period` (`period`),
  UNIQUE KEY `uq_period_current` (`currentFlag`),
  CONSTRAINT `ck_period_fechas` CHECK ((`closeAt` >= `openAt`))
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `period`
--

LOCK TABLES `period` WRITE;
/*!40000 ALTER TABLE `period` DISABLE KEYS */;
INSERT INTO `period` (`idPeriod`, `period`, `openAt`, `closeAt`, `isCurrent`, `createdAt`, `updatedAt`) VALUES (1,'Desempeño 2025-2026','2025-01-01','2026-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(2,'Desempeño 2026-2027','2026-01-01','2027-12-31',0,'2026-10-29 19:29:54','2026-11-25 16:37:00'),(3,'Desempeño 2027-2028','2027-01-01','2028-12-31',1,'2026-10-29 19:29:54','2026-11-25 16:37:00'),(4,'Desempeño 2028-2029','2028-01-01','2029-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(5,'Desempeño 2029-2030','2029-01-01','2030-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(6,'Desempeño 2030-2031','2030-01-01','2031-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(7,'Desempeño 2031-2032','2031-01-01','2032-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(8,'Desempeño 2032-2033','2032-01-01','2033-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(9,'Desempeño 2033-2034','2033-01-01','2034-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(10,'Desempeño 2034-2035','2034-01-01','2035-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(11,'Desempeño 2035-2036','2035-01-01','2036-12-31',0,'2026-10-29 19:29:54','2026-11-07 15:19:53'),(12,'Desempeño 2036-2037','2036-01-01','2037-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(13,'Desempeño 2037-2038','2037-01-01','2038-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(14,'Desempeño 2038-2039','2038-01-01','2039-12-31',0,'2026-10-29 19:29:54','2026-10-29 19:29:54'),(15,'Desempeño 2039-2040','2039-01-01','2040-12-31',0,'2026-10-29 19:29:54','2026-11-24 19:10:34');
/*!40000 ALTER TABLE `period` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `person`
--

DROP TABLE IF EXISTS `person`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `person` (
  `idPerson` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `noEmployee` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `position` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fkDepartment` int DEFAULT NULL,
  `fkManager` int DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idPerson`),
  UNIQUE KEY `uq_person_noEmployee` (`noEmployee`),
  KEY `idx_person_manager` (`fkManager`),
  KEY `idx_person_name` (`name`),
  KEY `idx_person_department` (`fkDepartment`),
  CONSTRAINT `fk_person_department` FOREIGN KEY (`fkDepartment`) REFERENCES `department` (`idDepartment`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_person_manager` FOREIGN KEY (`fkManager`) REFERENCES `person` (`idPerson`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=144 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `person`
--

LOCK TABLES `person` WRITE;
/*!40000 ALTER TABLE `person` DISABLE KEYS */;
INSERT INTO `person` VALUES (12,'sistemas','000000','ninguno',13,NULL,'2026-10-28 17:22:21','2026-11-30 19:28:22'),(16,'Sergio E. Olea Campoy',NULL,'Director de Operaciones',1,NULL,'2026-11-30 19:29:50','2026-11-30 19:29:50'),(17,'Joel Francisco Parra Lopez','4701','Gerente de Planta',2,16,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(18,'Sergio Manuel Fernandez Mendivil','4599','Gerente de Calidad',3,16,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(19,'Adrian Alberto Flores Ruiz','6197','Coord. Producción',4,17,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(20,'Rodrigo Adrian Flores Raygoza','6868','Supervisor Corte',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(21,'Jose Luis Vega Cruz','15985','Supervisor Corte',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(22,'Hector Majulio Anaya','2260','Supervisor Corte',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(23,'Daniel Arturo Valverde Peralta','5495','Supervisor Sacrificio',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(24,'Marcos Efren Moroyoqui Elizondo','544','Supervisor Empaque',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(25,'Mario Gaspar Ruiz Almada','29','Sup Jr Sacrificio',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(26,'Rosa Aurora Valenzuela Duarte','442','Sup Jr Porcionados',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(27,'Saul Heriberto Mojica Alcantar','16459','Sup Jr Deshuese',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(28,'Jose Pedro Lopez Valenzuela','9574','Sup Jr Empaque',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(29,'Manuel Eduardo Medina Franco','5149','Auxiliar Collar/Shoulder',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(30,'Erika Judith Valenzuela Medina','3629','Auxiliar Lomo/Belly',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(31,'Mirna Yadira Mendez Garcia','1109','Auxiliar Jamon/Tender',4,19,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(32,'Noe Miguel Reyna Soto','5289','Coord. Embarques',5,17,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(33,'Hiram Alfonso Sanchez Ruiz','6224','Supervisor Cargas y Cedis',5,32,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(34,'Edgar Emmanuel Zazueta Cardenas','3275','Supervisor Inventarios',5,32,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(35,'Carlos Hilario Soto Olivas','4345','Supervisor mejorado de ave',5,32,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(36,'Jose Alberto Flores Valenzuela','1506','Sup Jr. Paletizado',5,32,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(37,'Javier Ivan Medina Esparza','6993','Sup Jr. mejorado de ave',5,32,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(38,'Ivan Soto Lopez','7039','Sup Jr. mejorado de ave',5,32,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(39,'Myrna Myreya Durazo Flores','6981','Coord. RH',6,17,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(40,'Itzel Briceño Manjarrez','16352','Capacitación',6,39,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(41,'Clarivel Martinez Avilez','10996','Reclutamiento',6,39,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(42,'Maria Edilia Giron Mendoza','14950','Nómina',6,39,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(43,'Reyna Guadalupe Hernandez Garcia','10597','Auxiliar Nómina',6,39,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(44,'Wendy Zempoalt Espinoza','4270','Coord. Planeación',7,17,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(45,'German Aguilar Campoy','16457','Supervisor Procesados',7,44,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(46,'Gladys Guadalupe Aguilar Gomez','3705','Aux. Planeación',7,44,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(47,'Alberto Apodaca Zamudio','7817','Encargado Cocina',7,39,'2026-11-30 19:29:50','2026-12-02 16:22:44'),(48,'Rodolfo Jimenez Reyes','108','Coord. Mtto',8,17,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(49,'Ramon Portillo Avila','1976','Supervisor Mtto',8,48,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(50,'Jesus Ulises Nuñez Leon','15222','Programador Svision',8,48,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(51,'Francisco Hurtado Gutierrez','2469','Sup. Jr Mtto',8,48,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(52,'Carlos Arturo Ovalle Ramirez','5707','Sup. Jr Mtto',8,48,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(53,'Misael Razo Castro','16071','Coord. Compras / Almacén',9,17,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(54,'Erik Ervey Lopez Lopez','15955','Supervisor Compras',9,53,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(55,'Leobardo Ismael Burboa Pacheco','16724','Supervisor Plásticos',9,53,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(56,'Eduardo Duarte Garcia','10252','Supervisor Refacciones',9,53,'2026-11-30 19:29:50','2026-12-01 18:44:27'),(57,'Jesus Daniel Vasquez Valenzuela','6793','Supervisor Cartón',9,53,'2026-11-30 19:29:50','2026-12-01 18:44:35'),(58,'Marbella Aguilar Valenzuela','4929','Aux. Compras',9,53,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(59,'Yessika Jhoanna Esquer Montes','5379','Aux. Almacén',9,53,'2026-11-30 19:29:50','2026-12-01 18:44:18'),(60,'Andres Aguilar Campoy','16672','Ayudante Almacén',9,53,'2026-11-30 19:29:50','2026-12-01 18:43:53'),(61,'Luis Eduardo Flores Torres','10690','Coord. Rendimiento',10,17,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(62,'Luis Gerardo Valenzuela Torrentera','16772','Sup. Jr Rendimiento',10,61,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(63,'Ivette Leal Franco','7516','Auditor. Rendimiento',10,64,'2026-11-30 19:29:50','2026-12-01 15:51:47'),(64,'Rosa Ines Flores Rodriguez','2311','Coord. Calidad',11,18,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(65,'Sergio Ramon Molina Roman','4454','Sup. Calidad',11,64,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(66,'Tomas Alberto Cabrera Cota','3810','Sup. Sanidad',11,64,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(67,'Enrique Gaytan Garcia','3512','Sup. Mtto Edif.',11,64,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(68,'Victor Manuel Romero Saucedo','3661','Sup. Lavandería',11,64,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(69,'Juan Ernesto Esquer Zazueta','4306','Sup. Jr Sanidad',11,64,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(70,'Hector Amaury Bracamontes Munguia','10544','Coord. SHE',12,18,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(71,'Dulce Abigail Rascon Perez','16282','Supervisor Jr SHE',12,70,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(72,'Jesus Gilberto Cantu Estrella','10114','Analista Seguridad',12,70,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(73,'Manuel Alejandro Alcantar Partida','16766','Analista Seguridad',12,70,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(74,'Pedro Jose Rodriguez Morones','9941','Analista Seguridad',12,70,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(75,'Sylvia Marysol Osorio Zazueta','3022','Coord. Ingeniería',13,16,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(76,'Luis Alberto Bacasiari Arguelles','8045','Ing. Mejora Continua',13,75,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(77,'Rosita Berenice Verdugo Leon','3662','Nuevos Procesos',13,75,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(78,'Juan Carlos Hernandez Ayala','16764','Ing. Proyectos',13,75,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(79,'Victor Manuel Parra Robles','16458','Analista de Datos',13,75,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(80,'Daniel Eduardo Campoy Tapia','4486','Ing Jr. Mejora Continua',13,75,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(81,'Hermann Salomon Cazares Arellano','10302','Técnico Sistemas / Pogramador',13,75,'2026-11-30 19:29:50','2026-12-01 18:51:06'),(82,'Claudia Patricia Ruelas Lopez','1281','Téc. Nvos Procesos',13,75,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(83,'Armando Mandujano Perez','16704','Coord. DO',14,16,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(84,'Jose Alvaro Bacasegua Gil',NULL,'Dir. Planeación y Mtto Eléctrico',15,16,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(85,'Diego Monje Beltran','10552','Aux Planeación y Mtto Eléctrico',15,84,'2026-11-30 19:29:50','2026-11-30 19:47:17'),(143,'planeaciondo',NULL,'planeaciondo',7,NULL,'2026-12-18 17:47:52','2026-12-18 17:47:52');
/*!40000 ALTER TABLE `person` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `report`
--

DROP TABLE IF EXISTS `report`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `report` (
  `idReport` int NOT NULL AUTO_INCREMENT,
  `fkPersonEvaluated` int NOT NULL,
  `fkPersonWrite` int NOT NULL,
  `fkPeriod` int NOT NULL,
  `open` tinyint(1) NOT NULL DEFAULT '1',
  `kpi` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kpiResult` decimal(6,2) DEFAULT NULL,
  `weightKpi` decimal(5,2) NOT NULL DEFAULT '0.00',
  `appliesKpi` tinyint(1) NOT NULL DEFAULT '1',
  `appliesObjectives` tinyint(1) NOT NULL DEFAULT '1',
  `averageResults` decimal(6,2) DEFAULT NULL,
  `scoreResults` decimal(6,2) DEFAULT NULL,
  `averageConduct` decimal(6,2) DEFAULT NULL,
  `scoreConduct` decimal(6,2) DEFAULT NULL,
  `finalScore` decimal(6,2) DEFAULT NULL,
  `finalPerformance` enum('bajo','esperado','alto') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `openBlockGeneral` tinyint(1) NOT NULL DEFAULT '1',
  `openBlockKpi` tinyint(1) NOT NULL DEFAULT '1',
  `openBlockObjective` tinyint(1) NOT NULL DEFAULT '1',
  `openBlockCompetency` tinyint(1) NOT NULL DEFAULT '1',
  `openBlockSummary` tinyint(1) NOT NULL DEFAULT '1',
  `openBlockComments` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `closedAt` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`idReport`),
  UNIQUE KEY `uq_report_persona_periodo` (`fkPersonEvaluated`,`fkPeriod`),
  KEY `idx_report_evaluated` (`fkPersonEvaluated`),
  KEY `idx_report_writer` (`fkPersonWrite`),
  KEY `idx_report_period` (`fkPeriod`),
  KEY `idx_report_open` (`open`),
  CONSTRAINT `fk_report_evaluated` FOREIGN KEY (`fkPersonEvaluated`) REFERENCES `person` (`idPerson`) ON DELETE RESTRICT,
  CONSTRAINT `fk_report_period` FOREIGN KEY (`fkPeriod`) REFERENCES `period` (`idPeriod`) ON DELETE RESTRICT,
  CONSTRAINT `fk_report_writer` FOREIGN KEY (`fkPersonWrite`) REFERENCES `person` (`idPerson`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `report`
--

LOCK TABLES `report` WRITE;
/*!40000 ALTER TABLE `report` DISABLE KEYS */;
INSERT INTO `report` VALUES (14,81,75,3,0,NULL,110.00,40.00,1,1,97.33,38.93,100.00,20.00,102.93,'alto',1,1,1,1,1,1,'2026-12-04 18:52:47','2026-12-07 16:45:43','2026-12-07 16:45:43'),(15,82,75,3,1,NULL,NULL,0.00,1,1,NULL,NULL,NULL,NULL,NULL,NULL,1,1,1,1,1,1,'2026-12-07 16:40:52','2026-12-07 16:40:52',NULL),(16,83,16,3,1,NULL,NULL,0.00,1,1,0.00,0.00,0.00,0.00,0.00,NULL,1,1,1,1,1,1,'2026-12-18 17:48:34','2026-12-18 22:31:02',NULL);
/*!40000 ALTER TABLE `report` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-22 12:37:53
