import fs from 'node:fs';
import path from 'node:path';
import {
  NOVEL_MANUSCRIPT,
  countChapterWords,
  exportFullManuscriptText,
  type Chapter,
} from '../src/manuscript/index';

type Speaker =
  | 'NARRATOR'
  | 'NOAH'
  | 'KLARA'
  | 'SOPHIE'
  | 'MAYA'
  | 'CLAIRE'
  | 'MARTIN_WEISS'
  | 'PROFESSOR_LINDNER'
  | 'FRAU_GRUBER'
  | 'HERR_MOSER'
  | 'HERR_NOVAK'
  | 'HERR_GRUBER'
  | 'LAUNDRY_WOMAN';

// Non-dialogue inline quotes inside narration that should stay NARRATOR
const NARRATIVE_PHRASE_QUOTES = new Set([
  '“morning red,”',
  '“excuse me”',
]);

// Explicit chapter:paragraph overrides where attribution is silent or multi-party
const EXPLICIT_SPEAKER_MAP: Record<string, Speaker> = {
  // Chapter 1: Noah & Klara
  '1:5': 'NOAH',
  '1:6': 'NOAH',
  '1:8': 'KLARA',
  '1:9': 'NOAH',
  '1:10': 'KLARA',
  '1:11': 'NOAH',
  '1:12': 'NOAH',
  '1:13': 'KLARA',
  '1:14': 'NOAH',
  '1:15': 'KLARA',
  '1:16': 'KLARA',
  '1:17': 'NOAH',
  '1:18': 'KLARA',
  '1:19': 'NOAH',
  '1:20': 'KLARA',
  '1:21': 'NOAH',
  '1:22': 'KLARA',
  '1:23': 'KLARA',
  '1:24': 'KLARA',
  '1:25': 'NOAH',
  '1:26': 'KLARA',
  '1:27': 'KLARA',
  '1:29': 'KLARA',
  '1:30': 'NOAH',
  '1:31': 'KLARA',
  '1:32': 'NOAH',
  '1:33': 'KLARA',
  '1:34': 'NOAH',
  '1:35': 'NOAH',
  '1:36': 'KLARA',
  '1:37': 'KLARA',
  '1:38': 'NOAH',
  '1:39': 'KLARA',
  '1:40': 'NOAH',
  '1:41': 'NOAH',
  '1:43': 'KLARA',
  '1:44': 'NOAH',
  '1:45': 'KLARA',
  '1:47': 'KLARA',
  '1:48': 'NOAH',
  '1:49': 'KLARA',
  '1:50': 'NOAH',
  '1:51': 'KLARA',

  // Chapter 2: Noah, Sophie, Klara
  '2:6': 'SOPHIE',
  '2:7': 'NOAH',
  '2:8': 'SOPHIE',
  '2:9': 'NOAH',
  '2:10': 'SOPHIE',
  '2:11': 'NOAH',
  '2:12': 'SOPHIE',
  '2:14': 'SOPHIE',
  '2:15': 'NOAH',
  '2:16': 'SOPHIE',
  '2:17': 'NOAH',
  '2:18': 'SOPHIE',
  '2:20': 'NOAH',
  '2:21': 'SOPHIE',
  '2:22': 'NOAH',
  '2:23': 'SOPHIE',
  '2:28': 'KLARA',
  '2:29': 'KLARA',
  '2:30': 'NOAH',
  '2:31': 'KLARA',
  '2:32': 'NOAH',
  '2:33': 'SOPHIE',
  '2:34': 'NOAH',
  '2:35': 'SOPHIE',
  '2:36': 'KLARA',
  '2:37': 'KLARA',
  '2:38': 'NOAH',
  '2:39': 'KLARA',
  '2:40': 'NOAH',
  '2:41': 'KLARA',
  '2:42': 'SOPHIE',
  '2:43': 'NOAH',
  '2:44': 'SOPHIE',
  '2:45': 'KLARA',
  '2:46': 'SOPHIE',
  '2:47': 'KLARA',
  '2:49': 'KLARA',
  '2:51': 'NOAH',
  '2:52': 'KLARA',
  '2:55': 'NOAH',
  '2:56': 'SOPHIE',
  '2:57': 'NOAH',
  '2:58': 'SOPHIE',
  '2:59': 'NOAH',
  '2:60': 'NOAH',
  '2:61': 'SOPHIE',
  '2:62': 'NOAH',
  '2:63': 'SOPHIE',
  '2:64': 'NOAH',
  '2:65': 'SOPHIE',
  '2:66': 'NOAH',
  '2:67': 'SOPHIE',
  '2:68': 'NOAH',
  '2:69': 'SOPHIE',
  '2:71': 'SOPHIE',
  '2:72': 'NOAH',
  '2:73': 'SOPHIE',
  '2:74': 'NOAH',
  '2:75': 'SOPHIE',
  '2:77': 'SOPHIE',
  '2:78': 'NOAH',
  '2:79': 'NOAH',
  '2:80': 'KLARA',
  '2:81': 'NOAH',
  '2:82': 'KLARA',
  '2:83': 'SOPHIE',
  '2:84': 'NOAH',
  '2:86': 'KLARA',
  '2:88': 'KLARA',
  '2:89': 'NOAH',

  // Chapter 3
  '3:6': 'SOPHIE',
  '3:7': 'NOAH',
  '3:8': 'SOPHIE',
  '3:13': 'NOAH',
  '3:14': 'NOAH',
  '3:15': 'SOPHIE',
  '3:16': 'NOAH',
  '3:17': 'SOPHIE',
  '3:23': 'NOAH',
  '3:26': 'SOPHIE',
  '3:27': 'NOAH',
  '3:29': 'KLARA',
  '3:32': 'SOPHIE',
  '3:34': 'KLARA',
  '3:38': 'SOPHIE',
  '3:39': 'NOAH',
  '3:42': 'KLARA',
  '3:43': 'NOAH',
  '3:44': 'KLARA',
  '3:45': 'NOAH',
  '3:46': 'KLARA',
  '3:47': 'NOAH',
  '3:48': 'KLARA',
  '3:49': 'NOAH',
  '3:50': 'KLARA',
  '3:54': 'SOPHIE',
  '3:55': 'KLARA',
  '3:56': 'SOPHIE',
  '3:57': 'KLARA',
  '3:59': 'SOPHIE',

  // Chapter 4
  '4:1': 'SOPHIE',
  '4:2': 'SOPHIE',
  '4:3': 'NOAH',
  '4:4': 'SOPHIE',
  '4:5': 'KLARA',
  '4:6': 'SOPHIE',
  '4:7': 'NOAH',
  '4:8': 'SOPHIE',
  '4:9': 'KLARA',
  '4:11': 'SOPHIE',
  '4:12': 'NOAH',
  '4:13': 'KLARA',
  '4:17': 'SOPHIE',
  '4:18': 'NOAH',
  '4:19': 'SOPHIE',
  '4:24': 'NOAH',
  '4:25': 'KLARA',
  '4:26': 'NOAH',
  '4:27': 'KLARA',
  '4:28': 'NOAH',
  '4:31': 'KLARA',
  '4:32': 'NOAH',
  '4:33': 'KLARA',
  '4:34': 'NOAH',
  '4:35': 'KLARA',
  '4:39': 'SOPHIE',
  '4:40': 'KLARA',
  '4:41': 'SOPHIE',
  '4:42': 'KLARA',
  '4:43': 'SOPHIE',

  // Chapter 5
  '5:3': 'LAUNDRY_WOMAN',
  '5:4': 'NOAH',
  '5:5': 'LAUNDRY_WOMAN',
  '5:6': 'LAUNDRY_WOMAN',
  '5:9': 'LAUNDRY_WOMAN',
  '5:10': 'NOAH',
  '5:11': 'LAUNDRY_WOMAN',
  '5:12': 'LAUNDRY_WOMAN',
  '5:17': 'PROFESSOR_LINDNER',
  '5:18': 'KLARA',
  '5:19': 'PROFESSOR_LINDNER',
  '5:23': 'NOAH',
  '5:24': 'NOAH',
  '5:25': 'KLARA',
  '5:26': 'NOAH',
  '5:27': 'KLARA',
  '5:28': 'NOAH',
  '5:30': 'KLARA',
  '5:31': 'NOAH',
  '5:32': 'KLARA',
  '5:33': 'NOAH',
  '5:35': 'KLARA',
  '5:36': 'NOAH',
  '5:38': 'SOPHIE',
  '5:39': 'KLARA',
  '5:40': 'SOPHIE',
  '5:44': 'SOPHIE',
  '5:45': 'KLARA',

  // Chapter 6
  '6:15': 'SOPHIE',
  '6:16': 'KLARA',
  '6:17': 'SOPHIE',
  '6:18': 'KLARA',
  '6:19': 'SOPHIE',
  '6:21': 'KLARA',
  '6:22': 'SOPHIE',
  '6:24': 'SOPHIE',
  '6:25': 'KLARA',
  '6:27': 'SOPHIE',
  '6:29': 'SOPHIE',
  '6:30': 'KLARA',
  '6:31': 'SOPHIE',
  '6:33': 'SOPHIE',
  '6:34': 'KLARA',
  '6:35': 'SOPHIE',
  '6:36': 'KLARA',
  '6:37': 'SOPHIE',
  '6:39': 'KLARA',
  '6:41': 'SOPHIE',
  '6:46': 'KLARA',
  '6:47': 'SOPHIE',
  '6:51': 'SOPHIE',
  '6:52': 'KLARA',
  '6:53': 'SOPHIE',
  '6:54': 'KLARA',
  '6:55': 'SOPHIE',
  '6:56': 'KLARA',
  '6:57': 'SOPHIE',

  // Chapter 7
  '7:6': 'FRAU_GRUBER',
  '7:7': 'SOPHIE',
  '7:8': 'FRAU_GRUBER',
  '7:11': 'SOPHIE',
  '7:12': 'NOAH',
  '7:13': 'SOPHIE',
  '7:14': 'NOAH',
  '7:15': 'SOPHIE',
  '7:16': 'NOAH',
  '7:17': 'SOPHIE',
  '7:20': 'SOPHIE',
  '7:21': 'NOAH',
  '7:22': 'SOPHIE',
  '7:24': 'SOPHIE',
  '7:25': 'NOAH',
  '7:26': 'NOAH',
  '7:27': 'SOPHIE',
  '7:28': 'SOPHIE',
  '7:29': 'NOAH',
  '7:30': 'SOPHIE',
  '7:31': 'SOPHIE',
  '7:32': 'NOAH',
  '7:34': 'SOPHIE',
  '7:35': 'NOAH',
  '7:36': 'SOPHIE',
  '7:37': 'NOAH',
  '7:38': 'SOPHIE',
  '7:43': 'SOPHIE',
  '7:44': 'NOAH',
  '7:45': 'SOPHIE',

  // Chapter 8
  '8:1': 'SOPHIE',
  '8:2': 'NOAH',
  '8:3': 'SOPHIE',
  '8:4': 'NOAH',
  '8:5': 'SOPHIE',
  '8:6': 'KLARA',
  '8:7': 'NOAH',
  '8:8': 'KLARA',
  '8:12': 'NOAH',
  '8:13': 'SOPHIE',
  '8:15': 'SOPHIE',
  '8:16': 'NOAH',
  '8:17': 'SOPHIE',
  '8:22': 'SOPHIE',
  '8:23': 'SOPHIE',
  '8:24': 'NOAH',
  '8:25': 'SOPHIE',
  '8:26': 'NOAH',
  '8:27': 'SOPHIE',
  '8:31': 'KLARA',
  '8:32': 'NOAH',
  '8:35': 'NOAH',
  '8:36': 'KLARA',
  '8:37': 'NOAH',
  '8:41': 'NOAH',
  '8:42': 'KLARA',
  '8:44': 'NOAH',
  '8:45': 'KLARA',
  '8:46': 'NOAH',
  '8:47': 'KLARA',
  '8:53': 'KLARA',
  '8:54': 'NOAH',
  '8:55': 'KLARA',
  '8:56': 'SOPHIE',
  '8:57': 'NOAH',
  '8:58': 'SOPHIE',
  '8:61': 'KLARA',
  '8:62': 'SOPHIE',
  '8:63': 'KLARA',
  '8:64': 'SOPHIE',

  // Chapter 9
  '9:11': 'KLARA',
  '9:12': 'NOAH',
  '9:13': 'KLARA',
  '9:14': 'NOAH',
  '9:15': 'KLARA',
  '9:19': 'NOAH',
  '9:20': 'KLARA',
  '9:21': 'NOAH',
  '9:22': 'KLARA',
  '9:26': 'SOPHIE',
  '9:27': 'SOPHIE',
  '9:31': 'NOAH',
  '9:33': 'NOAH',
  '9:34': 'NOAH',
  '9:35': 'SOPHIE',
  '9:36': 'NOAH',
  '9:37': 'SOPHIE',
  '9:38': 'NOAH',
  '9:40': 'SOPHIE',
  '9:42': 'NOAH',
  '9:43': 'SOPHIE',
  '9:44': 'NOAH',
  '9:45': 'SOPHIE',
  '9:49': 'NOAH',
  '9:50': 'SOPHIE',
  '9:51': 'NOAH',
  '9:52': 'SOPHIE',
  '9:56': 'SOPHIE',
  '9:59': 'SOPHIE',

  // Chapter 10
  '10:1': 'KLARA',
  '10:2': 'NOAH',
  '10:3': 'KLARA',
  '10:6': 'SOPHIE',
  '10:7': 'KLARA',
  '10:8': 'SOPHIE',
  '10:11': 'KLARA',
  '10:12': 'NOAH',
  '10:13': 'KLARA',
  '10:19': 'SOPHIE',
  '10:20': 'KLARA',
  '10:21': 'SOPHIE',
  '10:26': 'KLARA',
  '10:27': 'SOPHIE',
  '10:28': 'KLARA',
  '10:33': 'KLARA',
  '10:36': 'NOAH',
  '10:37': 'KLARA',
  '10:38': 'NOAH',
  '10:39': 'NOAH',
  '10:40': 'KLARA',
  '10:41': 'NOAH',
  '10:42': 'KLARA',
  '10:44': 'KLARA',
  '10:45': 'NOAH',
  '10:46': 'KLARA',
  '10:47': 'NOAH',
  '10:49': 'KLARA',
  '10:50': 'NOAH',
  '10:51': 'KLARA',
  '10:57': 'SOPHIE',

  // Chapter 11
  '11:3': 'NOAH',
  '11:4': 'KLARA',
  '11:5': 'NOAH',
  '11:6': 'KLARA',
  '11:8': 'NOAH',
  '11:11': 'NOAH',
  '11:12': 'KLARA',
  '11:13': 'NOAH',
  '11:14': 'KLARA',
  '11:17': 'SOPHIE',
  '11:19': 'SOPHIE',
  '11:23': 'NOAH',
  '11:24': 'SOPHIE',
  '11:25': 'KLARA',
  '11:26': 'SOPHIE',
  '11:32': 'KLARA',
  '11:33': 'KLARA',
  '11:34': 'SOPHIE',
  '11:35': 'SOPHIE',
  '11:43': 'SOPHIE',
  '11:44': 'KLARA',
  '11:45': 'SOPHIE',
  '11:46': 'KLARA',
  '11:48': 'KLARA',
  '11:49': 'NOAH',
  '11:51': 'NOAH',

  // Chapter 12
  '12:2': 'KLARA',
  '12:3': 'SOPHIE',
  '12:4': 'NOAH',
  '12:5': 'SOPHIE',
  '12:9': 'HERR_MOSER',
  '12:11': 'KLARA',
  '12:12': 'HERR_MOSER',
  '12:13': 'HERR_MOSER',
  '12:14': 'KLARA',
  '12:15': 'HERR_MOSER',
  '12:17': 'KLARA',
  '12:18': 'HERR_MOSER',
  '12:19': 'NOAH',
  '12:22': 'KLARA',
  '12:23': 'NOAH',
  '12:24': 'KLARA',
  '12:26': 'NOAH',
  '12:27': 'KLARA',
  '12:28': 'SOPHIE',
  '12:29': 'KLARA',
  '12:31': 'SOPHIE',
  '12:32': 'KLARA',
  '12:33': 'SOPHIE',
  '12:38': 'SOPHIE',
  '12:39': 'NOAH',
  '12:41': 'SOPHIE',
  '12:43': 'NOAH',
  '12:45': 'SOPHIE',
  '12:46': 'NOAH',
  '12:48': 'SOPHIE',
  '12:50': 'NOAH',
  '12:51': 'SOPHIE',
  '12:52': 'NOAH',
  '12:53': 'SOPHIE',

  // Chapter 13
  '13:6': 'SOPHIE',
  '13:7': 'KLARA',
  '13:11': 'SOPHIE',
  '13:12': 'KLARA',
  '13:13': 'SOPHIE',
  '13:15': 'NOAH',
  '13:17': 'NOAH',
  '13:19': 'SOPHIE',
  '13:20': 'NOAH',
  '13:21': 'NOAH',
  '13:22': 'KLARA',
  '13:23': 'KLARA',
  '13:24': 'SOPHIE',
  '13:25': 'KLARA',
  '13:26': 'SOPHIE',
  '13:27': 'KLARA',
  '13:30': 'SOPHIE',
  '13:31': 'KLARA',
  '13:32': 'SOPHIE',
  '13:34': 'SOPHIE',
  '13:39': 'NOAH',
  '13:40': 'NOAH',
  '13:41': 'SOPHIE',
  '13:42': 'SOPHIE',
  '13:43': 'NOAH',
  '13:44': 'SOPHIE',
  '13:45': 'KLARA',
  '13:46': 'SOPHIE',

  // Chapter 14
  '14:11': 'KLARA',
  '14:12': 'SOPHIE',
  '14:13': 'NOAH',
  '14:14': 'SOPHIE',
  '14:17': 'KLARA',
  '14:18': 'NOAH',
  '14:19': 'KLARA',

  // Chapter 15
  '15:19': 'FRAU_GRUBER',
  '15:20': 'FRAU_GRUBER',
  '15:21': 'SOPHIE',
  '15:22': 'FRAU_GRUBER',
  '15:23': 'SOPHIE',
  '15:24': 'FRAU_GRUBER',
  '15:25': 'SOPHIE',
  '15:26': 'FRAU_GRUBER',
  '15:28': 'NOAH',
  '15:29': 'NOAH',
  '15:32': 'SOPHIE',
  '15:33': 'NOAH',
  '15:34': 'SOPHIE',
  '15:35': 'NOAH',
  '15:36': 'SOPHIE',
  '15:37': 'KLARA',
  '15:39': 'SOPHIE',

  // Chapter 16
  '16:6': 'NOAH',
  '16:7': 'KLARA',
  '16:8': 'NOAH',
  '16:9': 'KLARA',
  '16:10': 'KLARA',
  '16:11': 'NOAH',
  '16:12': 'KLARA',
  '16:13': 'NOAH',
  '16:14': 'KLARA',
  '16:18': 'KLARA',
  '16:19': 'NOAH',
  '16:20': 'KLARA',
  '16:22': 'NOAH',
  '16:23': 'KLARA',
  '16:24': 'NOAH',
  '16:25': 'KLARA',
  '16:26': 'NOAH',
  '16:27': 'KLARA',
  '16:28': 'NOAH',
  '16:30': 'KLARA',
  '16:35': 'KLARA',
  '16:37': 'NOAH',
  '16:38': 'KLARA',
  '16:40': 'KLARA',
  '16:43': 'NOAH',
  '16:44': 'KLARA',
  '16:45': 'NOAH',
  '16:46': 'KLARA',
  '16:47': 'NOAH',
  '16:52': 'KLARA',
  '16:53': 'SOPHIE',
  '16:57': 'KLARA',
  '16:58': 'SOPHIE',

  // Chapter 17
  '17:2': 'SOPHIE',
  '17:3': 'NOAH',
  '17:4': 'SOPHIE',
  '17:5': 'SOPHIE',
  '17:10': 'NOAH',
  '17:11': 'SOPHIE',
  '17:12': 'NOAH',
  '17:15': 'SOPHIE',
  '17:16': 'NOAH',
  '17:17': 'SOPHIE',
  '17:18': 'NOAH',
  '17:19': 'SOPHIE',
  '17:21': 'NOAH',
  '17:22': 'SOPHIE',
  '17:23': 'NOAH',
  '17:24': 'NOAH',
  '17:25': 'SOPHIE',
  '17:27': 'SOPHIE',
  '17:29': 'NOAH',
  '17:30': 'SOPHIE',
  '17:32': 'SOPHIE',
  '17:33': 'NOAH',
  '17:34': 'NOAH',
  '17:35': 'SOPHIE',
  '17:36': 'SOPHIE',
  '17:37': 'NOAH',
  '17:38': 'SOPHIE',
  '17:39': 'NOAH',
  '17:40': 'SOPHIE',
  '17:41': 'SOPHIE',
  '17:42': 'NOAH',
  '17:43': 'SOPHIE',
  '17:44': 'NOAH',
  '17:45': 'SOPHIE',
  '17:46': 'SOPHIE',
  '17:50': 'SOPHIE',
  '17:51': 'SOPHIE',
  '17:52': 'NOAH',
  '17:53': 'SOPHIE',

  // Chapter 18
  '18:4': 'NOAH',
  '18:7': 'NOAH',
  '18:8': 'SOPHIE',
  '18:9': 'NOAH',
  '18:10': 'SOPHIE',
  '18:12': 'KLARA',
  '18:13': 'SOPHIE',
  '18:14': 'KLARA',
  '18:15': 'SOPHIE',
  '18:18': 'SOPHIE',
  '18:19': 'NOAH',
  '18:20': 'SOPHIE',
  '18:21': 'KLARA',
  '18:22': 'SOPHIE',
  '18:26': 'NOAH',
  '18:34': 'SOPHIE',
  '18:36': 'KLARA',
  '18:38': 'SOPHIE',
  '18:39': 'KLARA',
  '18:40': 'SOPHIE',
  '18:41': 'KLARA',
  '18:42': 'SOPHIE',
  '18:43': 'KLARA',
  '18:44': 'SOPHIE',
  '18:47': 'SOPHIE',
  '18:49': 'KLARA',
  '18:52': 'KLARA',
  '18:54': 'SOPHIE',

  // Chapter 19
  '19:8': 'MAYA',
  '19:9': 'NOAH',
  '19:10': 'MAYA',
  '19:11': 'NOAH',
  '19:12': 'MAYA',
  '19:15': 'MAYA',
  '19:16': 'NOAH',
  '19:17': 'MAYA',
  '19:18': 'NOAH',
  '19:19': 'MAYA',
  '19:22': 'NOAH',
  '19:23': 'MAYA',

  // Chapter 20
  '20:8': 'HERR_NOVAK',
  '20:9': 'SOPHIE',
  '20:11': 'HERR_NOVAK',
  '20:13': 'SOPHIE',
  '20:14': 'HERR_NOVAK',
  '20:15': 'HERR_NOVAK',
  '20:16': 'SOPHIE',
  '20:17': 'HERR_NOVAK',
  '20:19': 'SOPHIE',
  '20:20': 'HERR_NOVAK',

  // Chapter 21
  '21:9': 'MARTIN_WEISS',
  '21:10': 'MARTIN_WEISS',
  '21:13': 'KLARA',
  '21:14': 'MARTIN_WEISS',
  '21:15': 'KLARA',
  '21:17': 'MARTIN_WEISS',
  '21:18': 'KLARA',
  '21:19': 'KLARA',
  '21:21': 'MARTIN_WEISS',
  '21:22': 'KLARA',
  '21:23': 'MARTIN_WEISS',
  '21:25': 'MARTIN_WEISS',
  '21:26': 'KLARA',
  '21:27': 'MARTIN_WEISS',

  // Chapter 22
  '22:5': 'SOPHIE',
  '22:6': 'NOAH',
  '22:7': 'SOPHIE',
  '22:8': 'NOAH',
  '22:11': 'SOPHIE',
  '22:12': 'NOAH',
  '22:13': 'SOPHIE',
  '22:14': 'NOAH',
  '22:16': 'NOAH',
  '22:18': 'SOPHIE',
  '22:19': 'NOAH',
  '22:20': 'SOPHIE',
  '22:21': 'NOAH',
  '22:27': 'KLARA',
  '22:28': 'NOAH',
  '22:32': 'KLARA',
  '22:33': 'NOAH',
  '22:34': 'KLARA',
  '22:35': 'NOAH',
  '22:36': 'KLARA',
  '22:37': 'NOAH',
  '22:38': 'KLARA',
  '22:39': 'NOAH',
  '22:41': 'KLARA',
  '22:42': 'NOAH',
  '22:44': 'NOAH',

  // Chapter 23
  '23:3': 'SOPHIE',
  '23:4': 'KLARA',
  '23:5': 'SOPHIE',
  '23:7': 'KLARA',
  '23:8': 'SOPHIE',
  '23:10': 'KLARA',
  '23:12': 'SOPHIE',
  '23:13': 'KLARA',
  '23:15': 'SOPHIE',
  '23:16': 'KLARA',
  '23:17': 'SOPHIE',
  '23:20': 'SOPHIE',
  '23:24': 'SOPHIE',
  '23:25': 'KLARA',
  '23:26': 'SOPHIE',
  '23:27': 'KLARA',
  '23:28': 'SOPHIE',
  '23:32': 'NOAH',
  '23:33': 'SOPHIE',
  '23:38': 'NOAH',
  '23:39': 'SOPHIE',
  '23:40': 'NOAH',
  '23:41': 'KLARA',
  '23:42': 'NOAH',
  '23:43': 'SOPHIE',
  '23:44': 'KLARA',

  // Chapter 24
  '24:1': 'HERR_GRUBER',
  '24:6': 'NOAH',
  '24:7': 'KLARA',
  '24:9': 'HERR_GRUBER',
  '24:20': 'SOPHIE',
  '24:21': 'NOAH',
  '24:23': 'SOPHIE',
  '24:25': 'KLARA',
  '24:26': 'NOAH',

  // Chapter 25
  '25:4': 'SOPHIE',
  '25:5': 'KLARA',
  '25:6': 'SOPHIE',
  '25:11': 'KLARA',
  '25:12': 'KLARA',
  '25:13': 'NOAH',
  '25:14': 'KLARA',
  '25:15': 'SOPHIE',
  '25:16': 'NOAH',
  '25:17': 'NOAH',
  '25:18': 'KLARA',
  '25:19': 'NOAH',
  '25:20': 'SOPHIE',
  '25:21': 'SOPHIE',
  '25:22': 'NOAH',
  '25:23': 'NOAH',
  '25:24': 'SOPHIE',
  '25:25': 'NOAH',
  '25:26': 'SOPHIE',
  '25:27': 'NOAH',
  '25:30': 'KLARA',
  '25:31': 'KLARA',
  '25:32': 'NOAH',
  '25:33': 'KLARA',
  '25:34': 'NOAH',
  '25:35': 'KLARA',
  '25:36': 'NOAH',
  '25:37': 'KLARA',
  '25:38': 'NOAH',
  '25:41': 'SOPHIE',
  '25:42': 'SOPHIE',
  '25:43': 'NOAH',
  '25:44': 'SOPHIE',

  // Chapter 26
  '26:4': 'SOPHIE',
  '26:5': 'KLARA',
  '26:9': 'KLARA',
  '26:10': 'NOAH',
  '26:11': 'KLARA',
  '26:13': 'SOPHIE',
  '26:14': 'NOAH',
  '26:15': 'SOPHIE',
  '26:16': 'NOAH',
  '26:20': 'SOPHIE',
  '26:21': 'SOPHIE',
  '26:22': 'KLARA',

  // Chapter 27
  '27:7': 'SOPHIE',
  '27:8': 'KLARA',
  '27:9': 'SOPHIE',
  '27:12': 'SOPHIE',
  '27:13': 'KLARA',
  '27:14': 'SOPHIE',
  '27:16': 'SOPHIE',
  '27:19': 'SOPHIE',
  '27:21': 'KLARA',
  '27:23': 'SOPHIE',
  '27:25': 'NOAH',
  '27:26': 'KLARA',
  '27:27': 'SOPHIE',
  '27:32': 'SOPHIE',
  '27:34': 'KLARA',
  '27:35': 'NOAH',
  '27:36': 'SOPHIE',
  '27:49': 'SOPHIE',
  '27:50': 'NOAH',
  '27:51': 'SOPHIE',
  '27:53': 'KLARA',
  '27:54': 'NOAH',
  '27:55': 'KLARA',
  '27:56': 'NOAH',
  '27:57': 'KLARA',
  '27:62': 'SOPHIE',
  '27:64': 'KLARA',
  '27:66': 'SOPHIE',

  // Epilogue
  'Epi:3': 'KLARA',
  'Epi:7': 'SOPHIE',
  'Epi:8': 'KLARA',
  'Epi:18': 'SOPHIE',
  'Epi:19': 'NOAH',
  'Epi:20': 'SOPHIE',
  'Epi:29': 'SOPHIE',
  'Epi:32': 'SOPHIE',
  'Epi:33': 'KLARA',
};

function cleanForTts(text: string): string {
  // Remove markdown-style *emphasis* asterisks so Kokoro doesn't read punctuation
  return text.replace(/\*([^*\n]+)\*/g, '$1').trim();
}

function splitParagraphToTtsLines(
  paragraph: string,
  speaker: Speaker | null
): string[] {
  if (!speaker || !paragraph.includes('“')) {
    return [`[NARRATOR] ${cleanForTts(paragraph)}`];
  }

  // Strip wrapper (*“...”*) parens around Sophie's train commentary
  const normalized = paragraph.replace(/\(\*(“[^”]+”)\*\)/g, '$1');

  // Split around curly double-quoted segments while keeping narrative inline quotes intact
  const tokens = normalized.split(/(“[^”]+”)/g).filter(Boolean);
  const lines: string[] = [];

  for (const token of tokens) {
    const trimmed = token.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('“') && trimmed.endsWith('”')) {
      if (NARRATIVE_PHRASE_QUOTES.has(trimmed)) {
        const plain = cleanForTts(trimmed.slice(1, -1));
        if (lines.length > 0 && lines[lines.length - 1].startsWith('[NARRATOR] ')) {
          lines[lines.length - 1] += ` ${plain}`;
        } else {
          lines.push(`[NARRATOR] ${plain}`);
        }
      } else {
        const spoken = cleanForTts(trimmed.slice(1, -1));
        if (spoken) {
          lines.push(`[${speaker}] ${spoken}`);
        }
      }
    } else {
      const narr = cleanForTts(trimmed);
      if (narr) {
        if (lines.length > 0 && lines[lines.length - 1].startsWith('[NARRATOR] ')) {
          lines[lines.length - 1] += ` ${narr}`;
        } else {
          lines.push(`[NARRATOR] ${narr}`);
        }
      }
    }
  }

  return lines;
}

function verifyAndExport() {
  const rootDir = process.cwd();
  const fullManuscript = exportFullManuscriptText(NOVEL_MANUSCRIPT);

  // 1. Write /manuscript.txt and sync /public/THE_DISTANCE_BETWEEN_SUMMERS_EXPANDED.txt
  fs.writeFileSync(path.join(rootDir, 'manuscript.txt'), fullManuscript, 'utf8');
  fs.writeFileSync(path.join(rootDir, 'public', 'THE_DISTANCE_BETWEEN_SUMMERS_EXPANDED.txt'), fullManuscript, 'utf8');

  // 2. Create /YouTube and copy manuscript.txt
  const ytDir = path.join(rootDir, 'YouTube');
  const abDir = path.join(ytDir, 'Audiobooks');
  const partsDir = path.join(abDir, 'parts');
  fs.mkdirSync(partsDir, { recursive: true });
  fs.writeFileSync(path.join(ytDir, 'manuscript.txt'), fullManuscript, 'utf8');

  // Audit: ensure every quoted paragraph has an entry in EXPLICIT_SPEAKER_MAP
  const allChapters: { ch: Chapter; chId: string }[] = [
    ...NOVEL_MANUSCRIPT.parts.flatMap((p) =>
      p.chapters.map((ch) => ({ ch, chId: String(ch.number) }))
    ),
    { ch: NOVEL_MANUSCRIPT.epilogue, chId: 'Epi' },
  ];

  const missing: string[] = [];
  for (const { ch, chId } of allChapters) {
    ch.paragraphs.forEach((p, idx) => {
      if (p.includes('“')) {
        const key = `${chId}:${idx}`;
        if (!EXPLICIT_SPEAKER_MAP[key]) {
          // Check if it's strictly a NARRATIVE_PHRASE_QUOTES only
          const quotes = p.match(/“[^”]+”/g) ?? [];
          const allInline = quotes.every((q) => NARRATIVE_PHRASE_QUOTES.has(q));
          if (!allInline) {
            missing.push(`${key} :: ${p.slice(0, 110)}`);
          }
        }
      }
    });
  }

  if (missing.length > 0) {
    console.error('MISSING SPEAKER MAPPINGS:\n' + missing.join('\n'));
    process.exit(1);
  }

  // 3. Build 4 balanced audiobook part files with Kokoro [SPEAKER] tags
  // Part 1: Front Matter + Chapters 1–6
  // Part 2: Chapters 7–12
  // Part 3: Chapters 13–20
  // Part 4: Chapters 21–27 + Epilogue
  const partRanges: {
    partNum: number;
    label: string;
    chapters: { partHeader?: string; ch: Chapter; chId: string }[];
    includeFrontMatter?: boolean;
  }[] = [
    { partNum: 1, label: 'Part 1 of 4', chapters: [], includeFrontMatter: true },
    { partNum: 2, label: 'Part 2 of 4', chapters: [] },
    { partNum: 3, label: 'Part 3 of 4', chapters: [] },
    { partNum: 4, label: 'Part 4 of 4', chapters: [] },
  ];

  for (const bookPart of NOVEL_MANUSCRIPT.parts) {
    let seenInPart: Record<number, boolean> = {};
    for (const ch of bookPart.chapters) {
      const n = ch.number!;
      let targetIdx = 0;
      if (n <= 6) targetIdx = 0;
      else if (n <= 12) targetIdx = 1;
      else if (n <= 20) targetIdx = 2;
      else targetIdx = 3;

      const partHeader = !seenInPart[targetIdx] && bookPart.chapters[0].number === n
        ? `${bookPart.roman}. ${bookPart.title}.`
        : undefined;
      seenInPart[targetIdx] = true;
      partRanges[targetIdx].chapters.push({
        partHeader,
        ch,
        chId: String(n),
      });
    }
  }
  partRanges[3].chapters.push({
    ch: NOVEL_MANUSCRIPT.epilogue,
    chId: 'Epi',
  });

  const speakerCounts: Record<string, number> = {};

  for (const range of partRanges) {
    const outLines: string[] = [];
    if (range.includeFrontMatter) {
      outLines.push(`[NARRATOR] The Distance Between Summers. A Novel. By Walusimbi Leon.`);
      outLines.push(`[PAUSE 1.0]`);
    } else {
      outLines.push(`[NARRATOR] The Distance Between Summers, ${range.label}.`);
      outLines.push(`[PAUSE 1.0]`);
    }

    let rawWordCount = 0;

    for (const item of range.chapters) {
      rawWordCount += countChapterWords(item.ch);
      if (item.partHeader) {
        outLines.push('');
        outLines.push(`[NARRATOR] ${item.partHeader}`);
        outLines.push(`[PAUSE 1.0]`);
      }

      outLines.push('');
      if (item.ch.number !== null) {
        outLines.push(`[NARRATOR] Chapter ${item.ch.number}. ${item.ch.title}.`);
      } else {
        outLines.push(`[NARRATOR] Epilogue. ${item.ch.title}.`);
      }
      outLines.push(`[PAUSE 0.8]`);

      item.ch.paragraphs.forEach((p, idx) => {
        const key = `${item.chId}:${idx}`;
        const sp = EXPLICIT_SPEAKER_MAP[key] ?? null;
        const ttsLines = splitParagraphToTtsLines(p, sp);
        for (const line of ttsLines) {
          outLines.push(line);
          const tagMatch = line.match(/^\[([A-Z_]+)\]/);
          if (tagMatch) {
            speakerCounts[tagMatch[1]] = (speakerCounts[tagMatch[1]] ?? 0) + 1;
          }
        }
        outLines.push(`[PAUSE 0.35]`);
      });
      outLines.push(`[PAUSE 1.2]`);
    }

    if (range.partNum === 4) {
      outLines.push(`[NARRATOR] End of novel. The Distance Between Summers, by Walusimbi Leon.`);
    }

    const fileName = `The Distance Between Summers Audiobook-part ${range.partNum}.txt`;
    fs.writeFileSync(path.join(partsDir, fileName), outLines.join('\n') + '\n', 'utf8');
    console.log(`Wrote ${fileName} (~${rawWordCount} narrative words, ${outLines.length} TTS lines)`);
  }

  console.log('Speaker segment counts:', JSON.stringify(speakerCounts, null, 2));
}

verifyAndExport();
